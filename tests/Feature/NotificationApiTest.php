<?php

namespace Tests\Feature;

use App\Models\App;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class NotificationApiTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Test notification acceptance via API.
     */
    public function test_api_accepts_notification()
    {
        $user = User::factory()->create();
        $app = App::create([
            'user_id' => $user->id,
            'name' => 'Test App',
            'api_key_hash' => hash('sha256', 'ak_test_secret'),
            'api_key_prefix' => 'ak_test',
            'is_active' => true,
        ]);

        $response = $this->withHeaders([
            'X-API-KEY' => 'ak_test_secret',
        ])->postJson('/api/v1/notify', [
            'type' => 'user.welcome',
            'channel' => 'email',
            'recipient' => 'test@example.com',
            'message' => 'Welcome to our platform!',
            'priority' => 'high',
        ]);

        $response->assertStatus(202)
            ->assertJsonStructure(['message', 'trace_id']);

        $this->assertDatabaseHas('notifications_log', [
            'app_id' => $app->id,
            'event_type' => 'user.welcome',
            'status' => 'sent',
        ]);
    }

    /**
     * Test API key authentication failure.
     */
    public function test_api_rejects_invalid_key()
    {
        $response = $this->withHeaders([
            'X-API-KEY' => 'invalid-key',
        ])->postJson('/api/v1/notify', [
            'type' => 'test',
            'recipient' => 'test',
            'message' => 'test',
        ]);

        $response->assertStatus(403);
    }
}
