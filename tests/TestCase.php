<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;

abstract class TestCase extends BaseTestCase
{
    public function createApplication()
    {
        $app = parent::createApplication();

        // Stop before RefreshDatabase can touch a cached or non-test connection.
        if ($app['config']->get('database.default') !== 'sqlite'
            || $app['config']->get('database.connections.sqlite.database') !== ':memory:') {
            throw new \LogicException('Tests require the isolated SQLite in-memory database. Clear cached configuration before testing.');
        }

        return $app;
    }
}
