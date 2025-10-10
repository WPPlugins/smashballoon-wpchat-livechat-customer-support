<?php

namespace SmashBalloon\WPChat\Common\Services\Database;

use SmashBalloon\WPChat\Common\Repositories\AgentsRepository;

class AgentRoutingService
{
	/**
	 * Repository for managing agents.
	 *
	 * @var AgentsRepository
	 */
	protected AgentsRepository $agentsRepository;

	/**
	 * Constructor.
	 *
	 * @param AgentsRepository $agentsRepository    Repository for agent data.
	 */
	public function __construct(AgentsRepository $agentsRepository)
	{
		$this->agentsRepository = $agentsRepository;
	}

	/**
	 * Get the next available agent.
	 *
	 * @return array Result with 'agent_id' and optional 'off_hours_info'.
	 */
	public function getNextAgent(): array
	{
		// In free version, just get the default agent.
		$agents = $this->agentsRepository->findAll();
		if (empty($agents)) {
			return ['agent_id' => null, 'off_hours_info' => null];
		}

		return ['agent_id' => (int)$agents[0]['id'], 'off_hours_info' => null];
	}

	/**
	 * Get agent details by ID
	 *
	 * @param int $agentId The agent ID.
	 * @return array|null Agent data or null if not found.
	 */
	public function getAgentById(int $agentId): ?array
	{
		return $this->agentsRepository->findById($agentId);
	}
}
