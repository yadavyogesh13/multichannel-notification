<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Facades\RateLimiter;

class RateLimitByApp
{
    /**
     * Handle an incoming request.
     *
     * @param  \Illuminate\Http\Request  $request
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     * @return \Symfony\Component\HttpFoundation\Response
     */
    public function handle(Request $request, Closure $next): Response
    {
        $appId = $request->get('app_id');

        if (!$appId) {
            return $next($request);
        }

        // Rate limit by app\_id (e.g. 100 requests per minute)
        if (RateLimiter::tooManyAttempts("app_rate_limit:{$appId}", 100)) {
            return response()->json([
                'error' => 'Rate limit exceeded',
                'retry_after' => RateLimiter::availableIn("app_rate_limit:{$appId}")
            ], 429);
        }

        RateLimiter::hit("app_rate_limit:{$appId}", 60);

        return $next($request);
    }
}
