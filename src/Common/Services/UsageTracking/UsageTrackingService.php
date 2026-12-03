<?php

namespace SmashBalloon\WPChat\Common\Services\UsageTracking;

if (!defined('ABSPATH')) {
	exit;
}

use SmashBalloon\WPChat\Common\Contracts\ServiceProviderInterface;
use SmashBalloon\WPChat\Common\Helpers\Logger;
use SmashBalloon\WPChat\Common\Services\SettingsService;

/**
 * Class UsageTrackingService
 *
 * Sends a weekly usage report to the Smash Balloon usage tracking service when
 * the site shares data (the dataSharingConsent setting: on in Pro, opt in for
 * Free). Same schedule, register-site and send flow as the SB Pro plugins.
 *
 * @package SmashBalloon\WPChat\Common\Services\UsageTracking
 */
class UsageTrackingService implements ServiceProviderInterface
{
	/**
	 * Settings service.
	 *
	 * @var SettingsService
	 */
	private SettingsService $settingsService;

	/**
	 * Report payload builder.
	 *
	 * @var UsageReportBuilder
	 */
	private UsageReportBuilder $reportBuilder;

	/**
	 * Constructor.
	 *
	 * @param SettingsService    $settingsService Settings (data sharing consent).
	 * @param UsageReportBuilder $reportBuilder   Report payload builder.
	 */
	public function __construct(SettingsService $settingsService, UsageReportBuilder $reportBuilder)
	{
		$this->settingsService = $settingsService;
		$this->reportBuilder = $reportBuilder;
	}

	/**
	 * Hook the weekly schedule and its cron callback.
	 *
	 * @inheritDoc
	 */
	public function register(): void
	{
		add_action('wp_loaded', array($this, 'maybeSchedule'));
		add_action(UsageTrackingConfig::CRON_HOOK, array($this, 'runCron'));
		add_action('wpchat_plugin_deactivated', array($this, 'unschedule'));
	}

	/**
	 * Whether the site shares usage data.
	 *
	 * @return bool
	 */
	public function isEnabled(): bool
	{
		$settings = $this->settingsService->getAllSettings();
		$enabled = !empty($settings['dataSharingConsent']);

		return (bool) apply_filters('wpchat_usage_tracking_enabled', $enabled);
	}

	/**
	 * Schedule the weekly report at a random time in the week, or clear it
	 * when the site stopped sharing data.
	 */
	public function maybeSchedule(): void
	{
		$scheduled = wp_next_scheduled(UsageTrackingConfig::CRON_HOOK);

		if (!$this->isEnabled()) {
			if ($scheduled) {
				$this->unschedule();
			}
			return;
		}

		if ($scheduled) {
			return;
		}

		$offset = wp_rand(0, WEEK_IN_SECONDS - 1);
		wp_schedule_event(time() + HOUR_IN_SECONDS + $offset, 'weekly', UsageTrackingConfig::CRON_HOOK);
	}

	/**
	 * Clear the weekly report.
	 */
	public function unschedule(): void
	{
		wp_clear_scheduled_hook(UsageTrackingConfig::CRON_HOOK);
	}

	/**
	 * Cron callback.
	 */
	public function runCron(): void
	{
		$this->sendReport();
	}

	/**
	 * Register the site if needed, then send the report.
	 *
	 * @return bool True when a report was sent.
	 */
	public function sendReport(): bool
	{
		if (!$this->isEnabled()) {
			return false;
		}

		$host = (string) wp_parse_url(home_url(), PHP_URL_HOST);
		if (UsageTrackingConfig::isExcludedHost($host)) {
			return false;
		}

		$lastSend = (int) get_option(UsageTrackingConfig::OPTION_LAST_SEND, 0);
		if ($lastSend > time() - (WEEK_IN_SECONDS - DAY_IN_SECONDS)) {
			return false;
		}

		$siteToken = $this->getSiteToken();
		if (null === $siteToken) {
			$this->scheduleRetry();
			return false;
		}

		$periodEnd = gmdate('Y-m-d', time() - DAY_IN_SECONDS);
		$periodStart = gmdate('Y-m-d', time() - 7 * DAY_IN_SECONDS);
		$payload = $this->reportBuilder->build($siteToken, $periodStart, $periodEnd);

		if (null === $this->post(UsageTrackingConfig::getUsageReportUrl(), $payload)) {
			$this->scheduleRetry();
			return false;
		}

		update_option(UsageTrackingConfig::OPTION_LAST_SEND, time(), false);
		return true;
	}

	/**
	 * Try again in a day after a failed send, instead of waiting for next
	 * week's run. The weekly guard on last_send still stops a double send.
	 */
	private function scheduleRetry(): void
	{
		$retryAt = time() + DAY_IN_SECONDS;
		$next = wp_next_scheduled(UsageTrackingConfig::CRON_HOOK);
		if (false !== $next && $next <= $retryAt) {
			return;
		}

		wp_schedule_single_event($retryAt, UsageTrackingConfig::CRON_HOOK);
	}

	/**
	 * Stored site token, or a new one from register-site.
	 *
	 * @return string|null
	 */
	private function getSiteToken(): ?string
	{
		$token = get_option(UsageTrackingConfig::OPTION_SITE_TOKEN, '');
		if (is_string($token) && '' !== $token) {
			return $token;
		}

		$data = $this->post(
			UsageTrackingConfig::getRegisterSiteUrl(),
			array(
				'site_url'       => home_url(),
				'plugin_slug'    => UsageTrackingConfig::PLUGIN_SLUG,
				'plugin_version' => defined('WPCHAT_VERSION') ? (string) WPCHAT_VERSION : '',
			)
		);
		if (null === $data) {
			return null;
		}

		$token = $data['site_token'] ?? ($data['token'] ?? null);
		if (!is_string($token) || '' === $token) {
			return null;
		}

		$token = sanitize_text_field($token);
		update_option(UsageTrackingConfig::OPTION_SITE_TOKEN, $token, false);
		return $token;
	}

	/**
	 * POST JSON to the usage tracking service.
	 *
	 * @param string $url  Endpoint URL.
	 * @param array  $body Request body.
	 * @return array|null Decoded response body on 2xx (empty when it isn't JSON), null otherwise.
	 */
	private function post(string $url, array $body): ?array
	{
		$json = wp_json_encode($body);
		if (false === $json || strlen($json) > UsageTrackingConfig::MAX_PAYLOAD_BYTES) {
			$this->log('payload could not be encoded or is too large, send skipped');
			return null;
		}

		$response = wp_remote_post(
			$url,
			array(
				'timeout'    => UsageTrackingConfig::REQUEST_TIMEOUT,
				'headers'    => array('Content-Type' => 'application/json'),
				'body'       => $json,
				'user-agent' => 'WPChat/' . (defined('WPCHAT_VERSION') ? WPCHAT_VERSION : ''),
			)
		);

		if (is_wp_error($response)) {
			$this->log($response->get_error_message());
			return null;
		}

		$code = (int) wp_remote_retrieve_response_code($response);
		if ($code < 200 || $code >= 300) {
			$this->log('HTTP ' . $code . ' from ' . $url);
			return null;
		}

		$decoded = json_decode((string) wp_remote_retrieve_body($response), true);
		return is_array($decoded) ? $decoded : array();
	}

	/**
	 * Log a failure when WP_DEBUG is on.
	 *
	 * @param string $message Message.
	 */
	private function log(string $message): void
	{
		if (!defined('WP_DEBUG') || !WP_DEBUG) {
			return;
		}

		Logger::error('[WPChat Usage Tracking] ' . $message);
	}
}
