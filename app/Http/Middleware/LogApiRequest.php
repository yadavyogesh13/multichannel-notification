<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;
use Illuminate\Support\Str;
use App\Jobs\LogApiRequestJob;

class LogApiRequest
{
    /**
     * Handle an incoming request.
     *
     * @param  Closure(Request): (Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $traceId = (string) Str::uuid();

        // Attach trace_id to request attributes for reused in Controller
        $request->attributes->set('trace_id', $traceId);

        $start = microtime(true);

        $response = $next($request);

        $headers = $request->headers->all();
        // Sanitize sensitive headers
        unset($headers['x-api-key'], $headers['authorization']);

        dispatch(new LogApiRequestJob([
            'trace_id' => $traceId,
            'app_id' => $request->app_id ?? null,
            'method' => $request->method(),
            'endpoint' => $request->path(),
            'ip_address' => $request->ip(),
            'request_headers_sanitized' => json_encode($headers),
            'request_body' => json_encode($request->all()),
            'response_status' => $response->status(),
            'response_body' => $response->getContent(),
            'duration_ms' => (int) ((microtime(true) - $start) * 1000),
            'created_at' => now(),
            'updated_at' => now(),
        ]));

        return $response->header('X-Trace-Id', $traceId);
    }
}
