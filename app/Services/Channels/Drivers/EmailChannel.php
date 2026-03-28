<?php

namespace App\Services\Channels\Drivers;

use App\Models\NotificationLog;
use App\Services\Channels\ChannelDriver;
use App\Services\Channels\DriverResult;

class EmailChannel implements ChannelDriver
{
    /**
     * Send an Email via SendGrid (placeholder implementation).
     *
     * @param NotificationLog $log
     * @param array $data
     * @return DriverResult
     */
    public function send(NotificationLog $log, array $data): DriverResult
    {
        $start = microtime(true);

        try {
            // Placeholder for SendGrid API Call
            // $response = Http::post('https://api.sendgrid.com/v3/...');

            // For now, simulate success
            $latency = (int) ((microtime(true) - $start) * 1000);
            return DriverResult::success(['id' => 'SG987654321'], $latency);

        } catch (\Exception $e) {
            return DriverResult::failure($e->getMessage());
        }
    }
}
