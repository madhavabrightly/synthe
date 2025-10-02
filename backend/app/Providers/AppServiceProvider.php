<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Hash;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Prefer Argon2id for password hashing when available
        try {
            if (function_exists('password_algos') && in_array(PASSWORD_ARGON2ID, password_algos(), true)) {
                config(['hashing.driver' => 'argon2id']);
                // Optional: tune memory/cpu/time cost if needed
                config(['hashing.argon' => [
                    'memory' => 65536,
                    'threads' => 2,
                    'time' => 4,
                ]]);
            }
        } catch (\Throwable $e) {
            // leave default
        }
    }
}
