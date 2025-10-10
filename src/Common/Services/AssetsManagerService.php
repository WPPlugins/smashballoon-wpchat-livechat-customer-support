<?php

namespace SmashBalloon\WPChat\Common\Services;

use SmashBalloon\WPChat\Common\Contracts\ServiceProviderInterface;
use SmashBalloon\WPChat\Common\Contracts\VisibilityServiceInterface;
use SmashBalloon\WPChat\Common\Services\SupportService;
use SmashBalloon\WPChat\Common\Helpers\Utility;
use SmashBalloon\WPChat\Common\Helpers\UTMUrlGenerator;

/**
 * Class AssetsManagerService
 *
 * @package SmashBalloon\WPChat\Common\Services
 */
class AssetsManagerService implements ServiceProviderInterface
{
	/**
	 * The visibility service instance.
	 *
	 * @var VisibilityServiceInterface $visibilityService The visibility service instance.
	 */
	private VisibilityServiceInterface $visibilityService;

	/**
	 * The support service instance.
	 *
	 * @var SupportService $supportService The visibility service instance.
	 */
	private $supportService;

	/**
	 * The utility instance.
	 *
	 * @var Utility $utility The utility instance.
	 */
	private $utility;

	/**
	 * Service for retrieving settings.
	 *
	 * @var SettingsService
	 */
	private $settingsService;

	/**
	 * Service for retrieving entitlement data.
	 *
	 * @var EntitlementDataService
	 */
	private $entitlementDataService;

	/**
	 * Private settings service.
	 *
	 * @var PrivateSettingsService
	 */
	private $privateSettingsService;

	/**
	 * AssestManagerService constructor.
	 *
	 * @param VisibilityServiceInterface $visibilityService The visibility service instance.
	 * @param SupportService             $supportService    The support service instance.
	 * @param Utility                    $utility           The utility instance.
	 * @param SettingsService            $settingsService   The settings service instance.
	 * @param EntitlementDataService     $entitlementDataService The entitlement data service instance.
	 * @param PrivateSettingsService     $privateSettingsService The private settings service instance.
	 */
	public function __construct(VisibilityServiceInterface $visibilityService, SupportService $supportService, Utility $utility, SettingsService $settingsService, EntitlementDataService $entitlementDataService, PrivateSettingsService $privateSettingsService)
	{
		$this->visibilityService = $visibilityService;
		$this->supportService = $supportService;
		$this->utility = $utility;
		$this->settingsService = $settingsService;
		$this->entitlementDataService = $entitlementDataService;
		$this->privateSettingsService = $privateSettingsService;
	}


	/**
	 * Registers the service provider.
	 *
	 * This method is called to register the service provider with WordPress.
	 * It sets up hooks and filters for enqueuing scripts and styles.
	 *
	 * @return void
	 */
	public function register(): void
	{
		add_filter('script_loader_tag', [$this, 'filterScriptLoaderTag'], 10, 3);
		add_action('init', [$this, 'registerStyles']);
		add_action('admin_enqueue_scripts', [$this, 'enqueueAdminScripts']);
		add_action('admin_enqueue_scripts', [$this, 'enqueueAdminStyles']);
		add_action('wp_enqueue_scripts', [$this, 'enqueueFrontendScripts']);
		add_action('wp_enqueue_scripts', [$this, 'enqueueFrontendStyles']);
		add_filter('admin_body_class', [$this, 'addAdminBodyClass']);
	}

	/**
	 * Adds 'wp-chat-admin-body' class to admin body if admin assets are enqueued.
	 *
	 * @param string $classes Existing admin body classes.
	 * @return string Modified admin body classes.
	 */
	public function addAdminBodyClass($classes): string
	{
		if ($this->shouldEnqueueAdminAssets()) {
			$classes .= ' wp-chat-admin-body';
		}
		return $classes;
	}

	/**
	 * Check if we should enqueue admin assets.
	 *
	 * @return bool
	 */
	private function shouldEnqueueAdminAssets(): bool
	{
		// phpcs:ignore WordPress.Security.NonceVerification.Recommended
		return is_admin() && !empty($_GET['page']) && strpos(sanitize_text_field(wp_unslash($_GET['page'])), 'wp-chat') !== false;
	}

	/**
	 * Enqueue scripts and styles.
	 */
	public function registerStyles(): void
	{
		$this->loadFonts();
	}

	/**
	 * Enqueues the Inter font for the WordPress admin panel.
	 *
	 * This function loads the Inter font from an external source
	 * and applies it to the WordPress admin area. It ensures
	 * the font is available for styling elements in the admin UI.
	 */
	public function loadFonts(): void
	{
		wp_register_style('wpchat-inter-font', WPCHAT_PLUGIN_URL . 'public/assets/fonts/inter/inter.css', [], WPCHAT_VERSION);
	}

	/**
	 * Enqueue scripts and styles.
	 */
	public function enqueueAdminScripts(): void
	{
		// Enqueue admin scripts only on our admin pages.
		if ($this->shouldEnqueueAdminAssets()) {
			wp_enqueue_style('wpchat-inter-font');
			wp_register_script(
				'wp-chat-admin',
				WPCHAT_PLUGIN_URL . 'public/js/wp-chat-admin.js',
				['wp-api-fetch'],
				WPCHAT_VERSION,
				true
			);

			$getSystemInfo = $this->supportService->getSystemInfo();
			$timezoneDisplay = $this->utility->getFormattedTimezone();


			$settings = $this->settingsService->getAllSettings();
			$onboardingStatus = $settings['onboardingStatus'] ?? false;

			// Check if pro license exists in free version
			$hasProLicenseInFree = false;
			if (defined('WPCHAT_LITE') && WPCHAT_LITE) {
				$licenseKey = $this->privateSettingsService->getSetting('license_key');
				$hasProLicenseInFree = !empty($licenseKey);
			}

			wp_localize_script('wp-chat-admin', 'wpChatAdmin', [
				'pluginUrl' => WPCHAT_PLUGIN_URL,
				'pluginImageUrl' => WPCHAT_PLUGIN_URL . 'public/assets/images',
				'restNonce' => wp_create_nonce('wp_rest'),
				'restUrl' => rest_url('wpchat/v1/'),
				'mainPageUrl' => admin_url('admin.php?page=wp-chat'),
				'apiUrl' => WPCHAT_API_URL,
				// phpcs:ignore WordPress.Security.NonceVerification.Recommended
				'currentPage' => isset($_GET['page']) ? sanitize_text_field(wp_unslash($_GET['page'])) : '',
				'timezone'        => $timezoneDisplay,
				'systemInfo'      => $getSystemInfo,
				'systemInfoPlain' => str_replace('<br />', "\n", $getSystemInfo),
				'onboardingStatus' => $onboardingStatus,
				'accountUrl' => 'https://wpchat.com/account',
				'upgradeUrl' => 'https://wpchat.com/pricing',
				'adminEmail' => get_option('admin_email'),
				'productName' => defined('WPCHAT_PRODUCT_NAME') ? WPCHAT_PRODUCT_NAME : '',
				'storeUrl' => defined('WPCHAT_STORE_URL') ? WPCHAT_STORE_URL : 'https://wpchat.com',
				'urls' => [
					'upgrade' => UTMUrlGenerator::upgradeUrl(),
					'pricing' => UTMUrlGenerator::pricingUrl(),
					'support' => UTMUrlGenerator::supportUrl(),
					'manageLicense' => UTMUrlGenerator::generateUrl('/account/billing', ['utm_campaign' => 'license-management']),
					'downloadPro' => UTMUrlGenerator::generateUrl('/account/downloads/', [
						'utm_source' => 'wpchat-lite',
						'utm_medium' => 'admin-notice',
						'utm_campaign' => 'pro-license-detected',
					])
				],
				// Entitlement data
				'entitlement' => $this->entitlementDataService->getEntitlementData(),
				'features' => $this->entitlementDataService->getFeatureFlags(),
				'hasProLicenseInFree' => $hasProLicenseInFree
			]);

			// Localize license specific data
			wp_localize_script('wp-chat-admin', 'wpchatLicense', [
				'is_lite' => defined('WPCHAT_LITE') && WPCHAT_LITE,
				'is_pro' => defined('WPCHAT_PRO') && WPCHAT_PRO
			]);

			wp_enqueue_script('wp-chat-admin');
			wp_enqueue_media();
		}
	}

	/**
	 * Enqueue scripts and styles.
	 */
	public function enqueueAdminStyles(): void
	{
		// Enqueue admin styles only on our admin pages.
		if ($this->shouldEnqueueAdminAssets()) {
			$this->loadFonts();
			wp_register_style(
				'wp-chat-admin-style',
				WPCHAT_PLUGIN_URL . 'public/assets/wp-chat-admin.css',
				[],
				WPCHAT_VERSION
			);

			wp_enqueue_style('wp-chat-admin-style');
		}
	}

	/**
	 * Check if frontend assets should be loaded.
	 *
	 * @return array|false Returns visibility result array if assets should be loaded, false otherwise.
	 */
	private function shouldLoadFrontendAssets()
	{
		if (!$this->shouldEnqueueFrontendAssets()) {
			return false;
		}

		// Get visibility result - consistent array format from both free and pro
		$visibilityResult = $this->visibilityService->shouldIncludeChatbot();

		if (!$visibilityResult['should_include']) {
			return false;
		}

		return $visibilityResult;
	}

	/**
	 * Enqueue frontend styles.
	 */
	public function enqueueFrontendStyles(): void
	{
		$visibilityResult = $this->shouldLoadFrontendAssets();
		if (!$visibilityResult) {
			return;
		}

		$this->loadFonts();
		wp_enqueue_style('wpchat-inter-font');
	}

	/**
	 * Enqueue scripts and styles.
	 */
	public function enqueueFrontendScripts(): void
	{
		$visibilityResult = $this->shouldLoadFrontendAssets();
		if (!$visibilityResult) {
			return;
		}

		$funnelId = $visibilityResult['funnel_id'];

		wp_enqueue_script(
			'wp-chat-frontend',
			WPCHAT_PLUGIN_URL . 'public/js/wp-chat-frontend.js',
			[],
			WPCHAT_VERSION,
			true
		);

		wp_localize_script('wp-chat-frontend', 'wpChatFrontend', [
			'restNonce' => wp_create_nonce('wp_rest'),
			'restUrl' => rest_url('wpchat/v1/'),
			'frontendNonce' => wp_create_nonce('wpchat_frontend'),
			'isPro' => defined('WPCHAT_PRO') && WPCHAT_PRO,
			'funnelId' => $funnelId,
		]);
	}

	/**
	 * Check if we should enqueue frontend assets.
	 *
	 * @return bool
	 */
	public function shouldEnqueueFrontendAssets(): bool
	{
		return apply_filters('wp_chat_should_enqueue_frontend_assets', !is_admin());
	}

	/**
	 * Filters the script loader tag for specific script handles.
	 *
	 * This method modifies the script tag for scripts with handles containing
	 * 'wp-chat-' to use the `type="module"` attribute.
	 *
	 * @param string $tag The HTML script tag to be filtered.
	 * @param string $handle The script handle for the enqueued script.
	 * @param string $source The source URL of the enqueued script.
	 *
	 * @return string The modified or unmodified script tag.
	 */
	public function filterScriptLoaderTag($tag, $handle, $source)
	{
		if (strpos($handle, 'wp-chat-') !== false) {
			// phpcs:ignore WordPress.WP.EnqueuedResources.NonEnqueuedScript -- This is a filter modifying already-enqueued scripts to add type="module"
			$tag = '<script src="' . esc_url($source) . '" type="module" ></script>';
		}

		return $tag;
	}
}
