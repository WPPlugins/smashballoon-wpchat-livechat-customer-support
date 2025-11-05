<?php

namespace SmashBalloon\WPChat\Common\Services\Chat;

use SmashBalloon\WPChat\Common\Contracts\ServiceProviderInterface;

/**
 * Class ChatBubbleGUIService
 *
 * @package SmashBalloon\WPChat\Common\Services\Chat
 */
class ChatBubbleGUIService implements ServiceProviderInterface
{
	/**
	 * Track if shortcode is present on current page.
	 *
	 * @var bool
	 */
	private $shortcode_present = false;

	/**
	 * Register service hooks and filters.
	 *
	 * @return void
	 */
	public function register(): void
	{
		add_action('wp_body_open', [$this, 'injectChatBubbleTemplate']);
		add_action('init', [$this, 'chatBubbleShortCode']);
		add_action('wp', [$this, 'detectShortcodePresence']);
	}


	/**
	 * Register the [wpchat] shortcode.
	 *
	 * Allows users to manually place the chat bubble widget in specific
	 * locations using the [wpchat] shortcode with optional attributes.
	 *
	 * @return void
	 */
	public function chatBubbleShortCode()
	{
		add_shortcode('wpchat', [$this, 'renderChatBubbleShortCode']);
	}


	/**
	 * Detect if shortcode is present on current page.
	 *
	 * @return void
	 */
	public function detectShortcodePresence(): void
	{
		global $post;

		if (is_singular() && $post) {
			$this->shortcode_present = has_shortcode($post->post_content, 'wpchat');
		}
	}

	/**
	 * Inject chat bubble template automatically.
	 *
	 * @return void
	 */
	public function injectChatBubbleTemplate(): void
	{
		// Don't inject if shortcode is present on the page.
		if ($this->shortcode_present) {
			return;
		}

		echo wp_kses_post('<div id="wp-chat" class="wp-chat-frontend"></div>');
	}


	/**
	 * Render chat bubble for shortcode.
	 *
	 * Default: [wpchat] renders inline, visible, without toggle button.
	 *
	 * @param array $atts Shortcode attributes from WordPress
	 * @return string The HTML content for the shortcode (sanitized)
	 */
	public function renderChatBubbleShortCode($atts = []): string
	{
		// Parse shortcode attributes with smart defaults (inline, visible, no toggle)
		$attributes = shortcode_atts([
			'disablefixed' => 'true',       // Default to inline positioning
			'showchat' => 'true',           // Default to visible/open
			'disablechattoggle' => 'true',  // Default to no toggle button
		], $atts);

		// Build data attributes array with proper boolean conversion
		$data_attrs_array = [];

		// Convert to boolean using filter_var for flexible input handling
		if (filter_var($attributes['disablefixed'], FILTER_VALIDATE_BOOLEAN)) {
			$data_attrs_array[] = 'data-disable-fixed="true"';
		}
		if (filter_var($attributes['showchat'], FILTER_VALIDATE_BOOLEAN)) {
			$data_attrs_array[] = 'data-show-chat="true"';
		}
		if (filter_var($attributes['disablechattoggle'], FILTER_VALIDATE_BOOLEAN)) {
			$data_attrs_array[] = 'data-disable-chat-toggle="true"';
		}

		// Define allowed HTML for wp_kses with specific attributes
		$allowed_html = array(
			'div' => array(
				'id' => array(),
				'class' => array(),
				'data-disable-fixed' => array(),
				'data-show-chat' => array(),
				'data-disable-chat-toggle' => array(),
			),
		);

		// Build complete HTML string, then sanitize with explicit allowed tags
		$html = sprintf(
			'<div id="wp-chat" class="wp-chat-frontend" %s></div>',
			implode(' ', $data_attrs_array)
		);

		return wp_kses($html, $allowed_html);
	}
}
