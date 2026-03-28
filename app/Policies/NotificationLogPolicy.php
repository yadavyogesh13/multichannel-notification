<?php

namespace App\Policies;

use App\Models\NotificationLog;
use App\Models\User;

class NotificationLogPolicy
{
    /**
     * Determine whether the user can view the model.
     */
    public function view(User $user, NotificationLog $notificationLog): bool
    {
        return $notificationLog->app->user_id === $user->id;
    }
}
