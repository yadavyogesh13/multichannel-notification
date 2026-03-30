<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Channel extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'app_id',
        'type',
        'display_name',
        'config_encrypted',
        'is_verified',
        'is_active',
        'failure_count',
        'last_used_at',
        'priority',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'config_encrypted' => 'encrypted:json',     //This Fix allows array to be encrypted
        'is_verified' => 'boolean',
        'is_active' => 'boolean',
        'last_used_at' => 'datetime',
    ];

    public function app()
    {
        return $this->belongsTo(App::class);
    }
}
