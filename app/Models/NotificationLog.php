<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class NotificationLog extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'notifications_log';

    protected $fillable = [
        'trace_id',
        'app_id',
        'rule_id',
        'channel_id',
        'channel_type',
        'event_type',
        'recipient_masked',
        'status',
        'failure_reason',
        'provider_response',
        'retry_count',
        'latency_ms',
        'idempotency_key',
        'sent_at',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'provider_response' => 'array',
        'sent_at' => 'datetime',
        'retry_count' => 'integer',
        'latency_ms' => 'integer',
    ];

    public function app()
    {
        return $this->belongsTo(App::class);
    }

    public function rule()
    {
        return $this->belongsTo(Rule::class);
    }

    public function channel()
    {
        return $this->belongsTo(Channel::class);
    }
}
