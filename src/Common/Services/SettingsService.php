<?php

namespace SmashBalloon\WPChat\Common\Services;

use SmashBalloon\WPChat\Common\Helpers\Logger;

use SmashBalloon\WPChat\Common\Contracts\ServiceProviderInterface;
use SmashBalloon\WPChat\Common\Repositories\OptionsRepository;
use SmashBalloon\WPChat\Common\Services\Database\AgentsService;

/**
 * Class SettingsService
 *
 * @package WPChat\Common\Services
 */
class SettingsService implements ServiceProviderInterface
{
	/**
	 * The repository instance used for managing settings data.
	 *
	 * @var mixed $repository The repository instance used for managing settings data.
	 */
	private $repository;

	/**
	 * The agents service instance.
	 *
	 * @var AgentsService $agentsService The agents service instance.
	 */
	private $agentsService;

	/**
	 * Constructor for the SettingsService class.
	 *
	 * @param OptionsRepository $repository The repository instance used to manage options.
	 * @param AgentsService     $agentsService The agents service instance.
	 */
	public function __construct(OptionsRepository $repository, AgentsService $agentsService)
	{
		$this->repository = $repository;
		$this->agentsService = $agentsService;
	}

	/**
	 * @inheritDoc
	 */
	public function register(): void
	{
	}

	/**
	 * Retrieves all chat service settings, merging stored values with defaults.
	 *
	 * @return array Associative array of chat service settings.
	 */
	public function getAllSettings(): array
	{
		// Additional business logic could go here (e.g., merging with defaults).
		$defaults = [
			'whatsAppPhoneNumber' => '',
			'onboardingStatus' => false,
			'proUpsellStatus' => false,
			'preserveSettings' => false,
			'smartSearchEnabled' => true,
			'claimOfferTokenAmount' => 5000,
			'agentSettings' => [
				'timings' => false,
				'platforms' => [
					'whatsapp' => true,
					'telegram' => false,
					'instagram' => false,
					'phone' => false,
					'messenger' => false,
					'message' => false,
					'facetime' => false,
				],
				'offHoursRule' => 'disable',
				'selectedOffHoursAgent' => '',
			],
			'visibilitySettings' => [
				'mode' => 'include',
				'include' => [
					'pages' => [],
					'categories' => [],
					'tags' => [],
					'postTypes' => []
				],
				'exclude' => [
					'pages' => [],
					'categories' => [],
					'tags' => [],
					'postTypes' => []
				]
			],
			'customizerSettings' => [
				'theme' => 'basic',
				'chatToggleIcon' => 'chatBubbleLogo',
				'headerHeading' => __('How can we help you?', 'smashballoon-wpchat-livechat-customer-support'),
				'sendMessageHeading' => __('Send us a message', 'smashballoon-wpchat-livechat-customer-support'),
				'sendMessageSubHeading' => __('on a platform of your choice', 'smashballoon-wpchat-livechat-customer-support'),
				'faqHeading' => __('Frequently Asked Questions', 'smashballoon-wpchat-livechat-customer-support'),
				'chatbotAvatar' => 'wpChat',
				'chatbotName' => 'WPChat',
				'chatbotCustomAvatar' => '',
				'chatbotCustomName' => '',
				'brandColor' => 22,
				'reorderableKeys' => array('sendMessage', 'frequentQuestions', 'wpChatBranding'),
				'visibleMap' => array(
					'sendMessage' => true,
					'frequentQuestions' => true,
					'wpChatBranding' => true,
				),
				'chatInputVariation' => 'primary',
			],
		];
		$stored_settings = $this->repository->getSettings();
		return wp_parse_args($stored_settings, $defaults);
	}

	/**
	 * Updates a specific setting with the given key and value.
	 *
	 * This method retrieves the current settings, updates the specified key
	 * with the provided value, and saves the updated settings back to the repository.
	 *
	 * @param string $key The key of the setting to update.
	 * @param mixed  $value The new value to assign to the setting.
	 * @return bool Returns true if the settings were successfully updated, false otherwise.
	 */
	public function updateSetting(string $key, $value): bool
	{
		$settings = $this->repository->getSettings();
		$settings[$key] = $value;
		return $this->repository->updateSettings($settings);
	}

	/**
	 * Updates the settings with the provided array of settings.
	 *
	 * @param array $settings An associative array of settings to be updated.
	 *
	 * @return bool Returns true if the settings were successfully updated, false otherwise.
	 */
	public function updateSettings(array $settings): bool
	{
		$currentSettings = $this->repository->getSettings();

		// Check if this is the onboarding completion (status changing from false to true).
		if (
			isset($settings['onboardingStatus']) && $settings['onboardingStatus'] === true &&
			(!isset($currentSettings['onboardingStatus']) || $currentSettings['onboardingStatus'] === false)
		) {
			$this->createDefaultAgent($settings);
		}

		return $this->repository->updateSettings($settings);
	}

	/**
	 * Deletes all plugin settings from the WordPress options table.
	 *
	 * @return bool Returns true if the settings were successfully deleted, false otherwise.
	 */
	public function deleteSettings(): bool
	{
		return $this->repository->deleteSettings();
	}

	/**
	 * Creates a default agent if none exists.
	 *
	 * @param array $settings The current settings array.
	 * @return void
	 */
	private function createDefaultAgent(array $settings): void
	{
		$existingAgents = $this->agentsService->getAllAgents();
		if (empty($existingAgents)) {
			$siteName = get_bloginfo('name');
			$whatsAppNumber = isset($settings['whatsAppPhoneNumber']) ? $settings['whatsAppPhoneNumber'] : '';

			$defaultAgent = [
				'name' => $siteName,
				'platforms' => wp_json_encode(['whatsapp' => $whatsAppNumber]),
				'status' => 1,
				'avatar' => '',
			];

			$agentId = $this->agentsService->addAgent($defaultAgent);
			if (!$agentId) {
				// Log the error but don't fail the settings save operation
				Logger::error('Failed to create default agent during settings save');
			}
		}
	}
}
