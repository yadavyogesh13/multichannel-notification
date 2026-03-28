<?php

namespace App\Services\Channels;

use App\Models\NotificationLog;
use App\Services\Channels\Drivers\SmsChannel;
use App\Services\Channels\Drivers\EmailChannel;
use App\Services\Channels\Drivers\SlackChannel;
use Exception;

class ChannelDispatcher
{
    /**
     * Map channel types to their driver classes.
     *
     * @var array
     */
    protected array $drivers = [
        'sms' => SmsChannel::class,
        'email' => EmailChannel::class,
        'slack' => SlackChannel::class,
    ];

    /**
     * Dispatch the notification to the correct driver.
     *
     * @param NotificationLog $log
     * @param array $data
     * @return DriverResult
     */
    public function send(NotificationLog $log, array $data): DriverResult
    {
        $type = $log->channel_type;

        if (!isset($this->drivers[$type])) {
            return DriverResult::failure("Unsupported channel type: {$type}");
        }

        try {
            /** @var ChannelDriver $driver */
            $driver = app($this->drivers[$type]);
            return $driver->send($log, $data);
        } catch (Exception $e) {
            return DriverResult::failure($e->getMessage());
        }
    }
}
