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

            // Retrieve your saved Twilio credentials
            $config = $log->channel->config_encrypted;
            $sid    = $config['sid'] ?? null;
            $token  = $config['token'] ?? null;
            $from   = $config['from_number'] ?? null;

            if (!$sid || !$token || !$from) {
                return DriverResult::failure("Missing Twilio credentials in channel configuration.");
            }

            // Real Twilio API Call
            $response = Http::withBasicAuth($sid, $token)
                ->asForm()
                ->post("https://api.twilio.com/2010-04-01/Accounts/{$sid}/Messages.json", [
                    'To'   => $data['recipient'],
                    'From' => $from,
                    'Body' => $data['message'],
                ]);
            $latency = (int) ((microtime(true) - $start) * 1000);
            if ($response->successful()) {
                return DriverResult::success($response->json(), $latency);
            }

            return DriverResult::failure("Twilio API Error: " . $response->body());
        } catch (\Exception $e) {
            return DriverResult::failure($e->getMessage());
        }
    }
}
