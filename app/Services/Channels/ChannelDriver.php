<?php

namespace App\Services\Channels;

use App\Models\NotificationLog;

interface ChannelDriver
{
    /**
     * Send a notification through the driver.
     *
     * @param NotificationLog $log
     * @param array $data
     * @return DriverResult
     */
    public function send(NotificationLog $log, array $data): DriverResult;
}
