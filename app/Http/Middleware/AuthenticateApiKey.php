<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Facades\Cache;
use App\Models\App;

class AuthenticateApiKey
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $apiKey = $request->header('X-API-KEY');

        if (!$apiKey) {
            return response()->json(['error' => 'API key missing'], 401);
        }

        $hash = hash('sha256', $apiKey);

        $app = Cache::remember("api_key:$hash", 60, function () use ($hash) {
            return App::where('api_key_hash', $hash)->first();
        });

        if (!$app || !$app->is_active) {
            return response()->json(['error' => 'Invalid API key'], 403);
        }

        // Attach app context
        $request->merge(['app_id' => $app->id]);

        return $next($request);
    }
}
