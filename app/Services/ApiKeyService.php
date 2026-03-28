<?php

namespace App\Services;

class ApiKeyService
{
    public static function generate()
    {
        $key = 'sk_' . bin2hex(random_bytes(32));

        return [
            'plain' => $key,
            'hash' => hash('sha256', $key),
            'prefix' => substr($key, 0, 10),
        ];
    }
}