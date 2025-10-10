<?php


namespace SmashBalloon\WPChat\Vendor\DI\Definition\Source;

use SmashBalloon\WPChat\Vendor\DI\Definition\Exception\InvalidDefinition;
use SmashBalloon\WPChat\Vendor\DI\Definition\ObjectDefinition;
/**
 * Source of definitions for entries of the container.
 *
 * @author Matthieu Napoli <matthieu@mnapoli.fr>
 * @internal
 */
interface Autowiring
{
    /**
     * Autowire the given definition.
     *
     * @throws InvalidDefinition An invalid definition was found.
     */
    public function autowire(string $name, ?ObjectDefinition $definition = null) : ?ObjectDefinition;
}
