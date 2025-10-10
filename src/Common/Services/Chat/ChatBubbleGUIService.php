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
	 * ChatBubbleGUIService constructor.
	 */
	public function register(): void
	{
		add_action('wp_body_open', [$this, 'injectChatBubbleTemplate']);
		add_action('init', [$this, 'chatBubbleShortCode']);
	}


	/**
	 * Chat Bubble Shortcode
	 */
	public function chatBubbleShortCode()
	{
		add_shortcode('wpchat', [$this, 'injectChatBubbleTemplate']);
	}


	/**
	 * Inject chat bubble template.
	 */
	public function injectChatBubbleTemplate(): void
	{
		echo wp_kses_post('<div id="wp-chat" class="wp-chat-frontend"></div></body></html>');
	}
}
