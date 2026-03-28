<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class UsageLog extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'app_id',
        'period',
        'notifications_sent',
        'notifications_failed',
        'sms_count',
        'email_count',
        'slack_count',
        'api_requests',
        'plan_limit_snapshot',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'period' => 'date',
        'notifications_sent' => 'integer',
        'notifications_failed' => 'integer',
        'sms_count' => 'integer',
        'email_count' => 'integer',
        'slack_count' => 'integer',
        'api_requests' => 'integer',
        'plan_limit_snapshot' => 'integer',
    ];

    public function app()
    {
        return $this->belongsTo(App::class);
    }
}
