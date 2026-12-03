<?php

namespace SmashBalloon\WPChat\Common\Services\UsageTracking;

if (!defined('ABSPATH')) {
	exit;
}

use SmashBalloon\WPChat\Common\Contracts\EntitlementProviderInterface;
use SmashBalloon\WPChat\Common\Contracts\LicenseServiceInterface;
use SmashBalloon\WPChat\Common\Helpers\Utility;

/**
 * Class UsageReportBuilder
 *
 * Builds the weekly usage report: install, tier, licence and activation data,
 * and whether the licence comes from the All Access Bundle. It never reads
 * chats, FAQs, agents, analytics events or visitor data.
 *
 * @package SmashBalloon\WPChat\Common\Services\UsageTracking
 */
class UsageReportBuilder
{
	/**
	 * Licence origin: granted through the All Access Bundle.
	 */
	public const ORIGIN_AAB = 'aab';

	/**
	 * Licence origin: bought on wpchat.com.
	 */
	public const ORIGIN_PAID = 'paid';

	/**
	 * Licence origin: no licence on this site.
	 */
	public const ORIGIN_NONE = 'none';

	/**
	 * WPChat plans the usage tracking service accepts as a tier.
	 */
	private const KNOWN_PLANS = array('basic', 'plus', 'elite');

	/**
	 * Licence service.
	 *
	 * @var LicenseServiceInterface
	 */
	private LicenseServiceInterface $licenseService;

	/**
	 * Entitlement provider.
	 *
	 * @var EntitlementProviderInterface
	 */
	private EntitlementProviderInterface $entitlementProvider;

	/**
	 * Constructor.
	 *
	 * @param LicenseServiceInterface      $licenseService      Licence service (cached licence data).
	 * @param EntitlementProviderInterface $entitlementProvider Entitlement provider (plan).
	 */
	public function __construct(
		LicenseServiceInterface $licenseService,
		EntitlementProviderInterface $entitlementProvider
	) {
		$this->licenseService = $licenseService;
		$this->entitlementProvider = $entitlementProvider;
	}

	/**
	 * Build the payload for the usage-report endpoint.
	 *
	 * @param string $siteToken   Site token from register-site.
	 * @param string $periodStart Period start (Y-m-d).
	 * @param string $periodEnd   Period end (Y-m-d).
	 * @return array
	 */
	public function build(string $siteToken, string $periodStart, string $periodEnd): array
	{
		$license = $this->getLicenseSnapshot();

		return array(
			'schema_version'         => UsageTrackingConfig::SCHEMA_VERSION,
			'plugin'                 => UsageTrackingConfig::PLUGIN_SLUG,
			'type'                   => $this->isProBuild() ? 'pro' : 'free',
			'site_token'             => $siteToken,
			'payload_id'             => wp_generate_uuid4(),
			'period_start'           => $periodStart,
			'period_end'             => $periodEnd,
			'plugin_info'            => array(
				'slug'            => UsageTrackingConfig::PLUGIN_SLUG,
				'version'         => defined('WPCHAT_VERSION') ? (string) WPCHAT_VERSION : '',
				'license_tier'    => $this->getLicenseTier($license),
				'license_status'  => $license['status'],
				'license_expires' => $license['expires'],
				'license_item_id' => null,
			),
			'configuration_snapshot' => array(
				'environment' => $this->getEnvironment(),
				'license'     => $license,
			),
			'errors'                 => array(
				'license_error'      => in_array($license['status'], array('invalid', 'disabled', 'site_inactive', 'item_name_mismatch'), true) ? $license['status'] : null,
				'last_license_check' => get_option('wpchat_license_last_check', 0) ? (int) get_option('wpchat_license_last_check', 0) : null,
			),
			'dynamic_metrics'        => array(
				'period_start' => $periodStart,
				'period_end'   => $periodEnd,
			),
			'active_plugins'         => $this->getActivePlugins(),
			'active_theme'           => $this->getActiveTheme(),
		);
	}

	/**
	 * Licence data for this site, from the cached licence check. When the
	 * cache has expired the licence is checked again, so a licensed site is
	 * not reported as inactive. No key or customer data leaves the site.
	 *
	 * @return array{plan: string, price_id: int|null, origin: string, status: string|null, expires: string|null, activated: bool, license_limit: int|null, site_count: int|null}
	 */
	public function getLicenseSnapshot(): array
	{
		$hasKey = $this->isProBuild() && method_exists($this->licenseService, 'getStoredLicenseKey')
			&& null !== $this->licenseService->getStoredLicenseKey();
		$cached = $hasKey ? (array) $this->licenseService->getCachedLicenseStatus() : array();
		if ($hasKey && empty($cached)) {
			$cached = $this->refreshLicenseStatus();
		}

		$status = isset($cached['status']) && '' !== $cached['status'] ? (string) $cached['status'] : ($hasKey ? 'unknown' : null);
		$priceId = isset($cached['price_id']) && is_numeric($cached['price_id']) ? (int) $cached['price_id'] : null;
		$plan = $hasKey ? $this->normalizePlan($this->entitlementProvider->getPlan()) : 'free';

		return array(
			'plan'          => $plan,
			'price_id'      => $priceId,
			'origin'        => $hasKey ? $this->getLicenseOrigin($plan, $priceId) : self::ORIGIN_NONE,
			'status'        => $status,
			'expires'       => isset($cached['expires']) && '' !== $cached['expires'] ? (string) $cached['expires'] : null,
			'activated'     => in_array($status, array('valid', 'active'), true),
			'license_limit' => isset($cached['license_limit']) && is_numeric($cached['license_limit']) ? (int) $cached['license_limit'] : null,
			'site_count'    => isset($cached['site_count']) && is_numeric($cached['site_count']) ? (int) $cached['site_count'] : null,
		);
	}

	/**
	 * Whether this is the Pro build. A method so tests can run the Pro path.
	 *
	 * @return bool
	 */
	protected function isProBuild(): bool
	{
		return Utility::isProBuild();
	}

	/**
	 * Plan name for the report. The entitlement names the product, such as
	 * "WPChat Pro Elite", so this keeps the tier word only.
	 *
	 * @param string $plan Plan name from the entitlement.
	 * @return string Lower-case plan.
	 */
	private function normalizePlan(string $plan): string
	{
		$plan = strtolower(trim($plan));
		if (preg_match('/\b(' . implode('|', self::KNOWN_PLANS) . ')\b/', $plan, $match)) {
			return $match[1];
		}

		return $plan;
	}

	/**
	 * Licence data from a new licence check, used when the cached check has
	 * expired. A valid licence refills the cache. A check that fails still
	 * returns its status, such as "expired".
	 *
	 * @return array Licence data, or an empty array when the check returns none.
	 */
	private function refreshLicenseStatus(): array
	{
		$result = $this->licenseService->checkLicenseStatus(
			(string) $this->licenseService->getStoredLicenseKey(),
			untrailingslashit(home_url())
		);

		return isset($result['license_data']) && is_array($result['license_data'])
			? $result['license_data']
			: array();
	}

	/**
	 * Whether the licence was granted through the All Access Bundle: its price
	 * is the dedicated AAB price on its plan's download.
	 *
	 * @param string   $plan    Lower-case plan name.
	 * @param int|null $priceId Licence price ID.
	 * @return string One of the ORIGIN_* constants.
	 */
	public function getLicenseOrigin(string $plan, ?int $priceId): string
	{
		if (null === $priceId) {
			return self::ORIGIN_PAID;
		}

		foreach (UsageTrackingConfig::getAabPriceIds() as $aabPlan => $ids) {
			if (strtolower((string) $aabPlan) === $plan && in_array($priceId, array_map('intval', (array) $ids), true)) {
				return self::ORIGIN_AAB;
			}
		}

		return self::ORIGIN_PAID;
	}

	/**
	 * Tier for plugin_info.license_tier. An AAB licence reports as all_access,
	 * like the SB Pro plugins do for All Access licences.
	 *
	 * @param array $license Licence snapshot.
	 * @return string
	 */
	private function getLicenseTier(array $license): string
	{
		if (self::ORIGIN_AAB === $license['origin']) {
			return 'all_access';
		}
		if (self::ORIGIN_NONE === $license['origin']) {
			return 'free';
		}
		return in_array($license['plan'], self::KNOWN_PLANS, true) ? $license['plan'] : 'unknown';
	}

	/**
	 * Environment data (WordPress, PHP, theme, locale, multisite).
	 *
	 * @return array
	 */
	private function getEnvironment(): array
	{
		$theme = wp_get_theme();

		return array(
			'wp_version'           => get_bloginfo('version'),
			'php_version'          => PHP_VERSION,
			'active_theme'         => $theme->exists() ? (string) $theme->get('Name') : '',
			'locale'               => get_locale(),
			'multisite'            => is_multisite(),
			'site_count'           => is_multisite() ? (int) get_blog_count() : 1,
			'active_plugins_count' => count($this->getActivePluginBasenames()),
		);
	}

	/**
	 * Basenames of the active plugins.
	 *
	 * @return string[]
	 */
	private function getActivePluginBasenames(): array
	{
		return array_values(array_unique(array_merge(
			(array) get_option('active_plugins', array()),
			array_keys((array) get_site_option('active_sitewide_plugins', array()))
		)));
	}

	/**
	 * Active plugins with name, version and author.
	 *
	 * @return array
	 */
	private function getActivePlugins(): array
	{
		if (!function_exists('get_plugins')) {
			require_once ABSPATH . 'wp-admin/includes/plugin.php';
		}

		$allPlugins = get_plugins();
		$result = array();
		foreach ($this->getActivePluginBasenames() as $basename) {
			if (!isset($allPlugins[$basename])) {
				continue;
			}
			$data = $allPlugins[$basename];
			$result[] = array(
				'slug'    => $basename,
				'name'    => isset($data['Name']) ? sanitize_text_field((string) $data['Name']) : null,
				'version' => isset($data['Version']) ? sanitize_text_field((string) $data['Version']) : null,
				'author'  => isset($data['Author']) ? wp_strip_all_tags((string) $data['Author']) : null,
			);
		}

		return $result;
	}

	/**
	 * Active theme name and version.
	 *
	 * @return array|null
	 */
	private function getActiveTheme(): ?array
	{
		$theme = wp_get_theme();
		if (!$theme->exists()) {
			return null;
		}

		return array(
			'name'    => sanitize_text_field((string) $theme->get('Name')),
			'version' => sanitize_text_field((string) $theme->get('Version')),
		);
	}
}
