<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\NotifyRequest;
use App\Jobs\SendNotificationJob;
use App\Models\NotificationLog;
use Illuminate\Http\JsonResponse;

class NotifyController extends Controller
{
    /**
     * Accept a notification request and enqueue it.
     *
     * @param NotifyRequest $request
     * @return JsonResponse
     */
    public function notify(NotifyRequest $request): JsonResponse
    {
        $traceId = $request->attributes->get('trace_id');
        $appId = $request->get('app_id');
        $data = $request->validated();

        // Create the initial log entry
        $log = NotificationLog::create([
            'trace_id' => $traceId,
            'app_id' => $appId,
            'channel_type' => $data['channel'] ?? null,
            'event_type' => $data['type'],
            'recipient_masked' => $this->maskRecipient($data['recipient']),
            'status' => 'queued',
            'idempotency_key' => $data['idempotency_key'] ?? $traceId,
        ]);

        // Dispatch the background job
        SendNotificationJob::dispatch($log, $data);

        return response()->json([
            'message' => 'Notification accepted',
            'trace_id' => $traceId
        ], 202);
    }

    /**
     * Simple mask for recipient (e.g. +1234**** or ex****@mail.com)
     */
    protected function maskRecipient(string $recipient): string
    {
        if (str_contains($recipient, '@')) {
            [$user, $domain] = explode('@', $recipient);
            return substr($user, 0, 2) . '****@' . $domain;
        }

        return substr($recipient, 0, 4) . '****' . substr($recipient, -2);
    }
}
