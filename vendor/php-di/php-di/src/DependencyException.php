<?php


namespace SmashBalloon\WPChat\Vendor\DI;

use SmashBalloon\WPChat\Vendor\Psr\Container\ContainerExceptionInterface;
/**
 * Exception for the Container.
 * @internal
 */
class DependencyException extends \Exception implements ContainerExceptionInterface
{
}
