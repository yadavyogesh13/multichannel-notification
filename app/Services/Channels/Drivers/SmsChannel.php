<?php

namespace App\Services\Channels\Drivers;

use App\Models\NotificationLog;
use App\Services\Channels\ChannelDriver;
use App\Services\Channels\DriverResult;
use Illuminate\Support\Facades\Http;

class SmsChannel implements ChannelDriver
{
    /**
     * Send an SMS via Twilio (placeholder implementation).
     *
     * @param NotificationLog $log
     * @param array $data
     * @return DriverResult
     */
    public function send(NotificationLog $log, array $data): DriverResult
    {
        $start = microtime(true);

        try {
            // Placeholder for Twilio API Call
            // $response = Http::post('https://api.twilio.com/v1/...');
            
            // For now, simulate success
            $latency = (int) ((microtime(true) - $start) * 1000);
            return DriverResult::success(['sid' => 'TW123456789'], $latency);

        } catch (\Exception $e) {
            return DriverResult::failure($e->getMessage());
        }
    }
}
