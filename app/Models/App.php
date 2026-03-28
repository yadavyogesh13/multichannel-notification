<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;
use App\Models\Scopes\AppScope;
class App extends Model
{
    use HasFactory, SoftDeletes;

    /**
     * The "booted" method of the model.
     */
    protected static function booted(): void
    {
        static::addGlobalScope(new AppScope);
    }

    protected $fillable = [
        'user_id',
        'name',
        'api_key_hash',
        'api_key_prefix',
        'webhook_secret_encrypted',
        'monthly_quota_used',
        'timezone',
        'is_active',
        'created_by',
        'updated_by',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'monthly_quota_used' => 'integer',
        'webhook_secret_encrypted' => 'encrypted',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function channels()
    {
        return $this->hasMany(Channel::class);
    }

    public function rules()
    {
        return $this->hasMany(Rule::class);
    }

    /**
     * Generate a new API key for the app.
     *
     * @return string The raw API key
     */
    public static function generateApiKey(): string
    {
        $prefix = 'ak_' . Str::lower(Str::random(4));
        $secret = Str::random(32);
        
        return "{$prefix}_{$secret}";
    }

    /**
     * Set the API key hash and prefix from a raw key.
     *
     * @param string $rawKey
     * @return void
     */
    public function setApiKeyAttribute(string $rawKey): void
    {
        $parts = explode('_', $rawKey);
        
        $this->attributes['api_key_prefix'] = $parts[0] . '_' . $parts[1];
        $this->attributes['api_key_hash'] = hash('sha256', $rawKey);
    }
}
