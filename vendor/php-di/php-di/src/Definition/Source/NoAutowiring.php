<?php


namespace SmashBalloon\WPChat\Vendor\DI\Definition\Source;

use SmashBalloon\WPChat\Vendor\DI\Definition\Exception\InvalidDefinition;
use SmashBalloon\WPChat\Vendor\DI\Definition\ObjectDefinition;
/**
 * Implementation used when autowiring is completely disabled.
 *
 * @author Matthieu Napoli <matthieu@mnapoli.fr>
 * @internal
 */
class NoAutowiring implements Autowiring
{
    public function autowire(string $name, ?ObjectDefinition $definition = null) : ?ObjectDefinition
    {
        throw new InvalidDefinition(\sprintf('Cannot autowire entry "%s" because autowiring is disabled', $name));
    }
}
