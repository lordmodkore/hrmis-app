<?php

return [
    // Bearer tokens only: no request is ever authenticated by a cookie, so the
    // API needs no CSRF token. Restore statefulApi() if cookie login is added.
    'stateful' => [],
    'guard' => [],
    // Minutes until a token stops working. The default covers one working day.
    'expiration' => (int) env('SANCTUM_EXPIRATION', 720),
    'token_prefix' => env('SANCTUM_TOKEN_PREFIX', ''),
    'middleware' => [
        'authenticate_session' => Laravel\Sanctum\Http\Middleware\AuthenticateSession::class,
        'encrypt_cookies' => Illuminate\Cookie\Middleware\EncryptCookies::class,
        'validate_csrf_token' => Illuminate\Foundation\Http\Middleware\ValidateCsrfToken::class,
    ],
];
