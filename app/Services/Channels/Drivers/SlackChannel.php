<?php

namespace App\Services\Channels\Drivers;

use App\Models\NotificationLog;
use App\Services\Channels\ChannelDriver;
use App\Services\Channels\DriverResult;

class SlackChannel implements ChannelDriver
{
    /**
     * Send a Slack Webhook notification (placeholder implementation).
     *
     * @param NotificationLog $log
     * @param array $data
     * @return DriverResult
     */
    public function send(NotificationLog $log, array $data): DriverResult
    {
        $start = microtime(true);

        try {
            // Placeholder for Slack Webhook Call
            // $response = Http::post('https://hooks.slack.com/services/...');

            // For now, simulate success
            $latency = (int) ((microtime(true) - $start) * 1000);
            return DriverResult::success(['ok' => true], $latency);

        } catch (\Exception $e) {
            return DriverResult::failure($e->getMessage());
        }
    }
}
