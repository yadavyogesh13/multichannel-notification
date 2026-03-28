<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ApiLog extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'trace_id',
        'app_id',
        'method',
        'endpoint',
        'ip_address',
        'request_headers_sanitized',
        'request_body',
        'response_status',
        'response_body',
        'duration_ms',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'request_headers_sanitized' => 'array',
        'request_body' => 'array',
        'response_body' => 'array',
        'response_status' => 'integer',
        'duration_ms' => 'integer',
    ];

    public function app()
    {
        return $this->belongsTo(App::class);
    }
}
