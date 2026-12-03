<?php

namespace SmashBalloon\WPChat\Common\Services\UsageTracking;

if (!defined('ABSPATH')) {
	exit;
}

/**
 * Class UsageTrackingConfig
 *
 * Endpoints, option names and limits for the weekly usage report sent to the
 * Smash Balloon usage tracking service. Ported from the SB Pro plugins'
 * UsageTracking module, so the payload shape matches theirs.
 *
 * @package SmashBalloon\WPChat\Common\Services\UsageTracking
 */
class UsageTrackingConfig
{
	/**
	 * Plugin slug the usage tracking service knows WPChat by.
	 */
	public const PLUGIN_SLUG = 'wpchat';

	/**
	 * Payload schema version.
	 */
	public const SCHEMA_VERSION = '1.0';

	/**
	 * Weekly cron hook.
	 */
	public const CRON_HOOK = 'wpchat_usage_tracking_cron';

	/**
	 * Option: last successful send time.
	 */
	public const OPTION_LAST_SEND = 'wpchat_usage_tracking_last_send';

	/**
	 * Option: site token returned by register-site.
	 */
	public const OPTION_SITE_TOKEN = 'wpchat_usage_tracking_site_token';

	/**
	 * Default API base URL.
	 */
	public const DEFAULT_API_URL = 'https://usage.smashballoon.com/api';

	/**
	 * Register-site endpoint path.
	 */
	public const REGISTER_SITE_PATH = '/v1/register-site';

	/**
	 * Usage report endpoint path.
	 */
	public const USAGE_REPORT_PATH = '/v1/usage-report';

	/**
	 * Request timeout in seconds.
	 */
	public const REQUEST_TIMEOUT = 15;

	/**
	 * Max payload size in bytes before the send is skipped.
	 */
	public const MAX_PAYLOAD_BYTES = 262144;

	/**
	 * Hosts that never report (our own sites).
	 */
	public const EXCLUDED_HOSTS = array('smashballoon.com', 'wpchat.com');

	/**
	 * API base URL. Overridable with the WPCHAT_USAGE_TRACKING_API_URL constant
	 * or the wpchat_usage_tracking_api_url filter (for staging).
	 *
	 * @return string
	 */
	public static function getApiUrl(): string
	{
		$url = defined('WPCHAT_USAGE_TRACKING_API_URL') ? (string) WPCHAT_USAGE_TRACKING_API_URL : self::DEFAULT_API_URL;
		return rtrim((string) apply_filters('wpchat_usage_tracking_api_url', $url), '/');
	}

	/**
	 * Full URL of the register-site endpoint.
	 *
	 * @return string
	 */
	public static function getRegisterSiteUrl(): string
	{
		return self::getApiUrl() . self::REGISTER_SITE_PATH;
	}

	/**
	 * Full URL of the usage-report endpoint.
	 *
	 * @return string
	 */
	public static function getUsageReportUrl(): string
	{
		return self::getApiUrl() . self::USAGE_REPORT_PATH;
	}

	/**
	 * Price IDs of the dedicated All Access Bundle price, keyed by WPChat plan
	 * (Basic, Plus, Elite). A licence on one of these prices was granted
	 * through the All Access Bundle. Filled in once the wpchat.com price
	 * exists (SMASH-2552), and overridable with the
	 * wpchat_usage_tracking_aab_price_ids filter.
	 *
	 * @return array<string, int[]>
	 */
	public static function getAabPriceIds(): array
	{
		$ids = apply_filters('wpchat_usage_tracking_aab_price_ids', array());
		return is_array($ids) ? $ids : array();
	}

	/**
	 * Whether the current site is one of ours and must not report.
	 *
	 * @param string $host Site host.
	 * @return bool
	 */
	public static function isExcludedHost(string $host): bool
	{
		$host = strtolower($host);
		foreach (self::EXCLUDED_HOSTS as $excluded) {
			if ($host === $excluded || substr($host, -strlen('.' . $excluded)) === '.' . $excluded) {
				return true;
			}
		}
		return false;
	}
}
