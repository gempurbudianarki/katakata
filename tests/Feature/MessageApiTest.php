<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use App\Models\Message;

class MessageApiTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Test searching for messages of a name with no entries.
     */
    public function test_searching_non_existent_name_returns_empty(): void
    {
        $response = $this->getJson('/api/messages/search?name=Budi');

        $response->assertStatus(200)
                 ->assertJsonCount(0);
    }

    /**
     * Test creating a valid message and retrieving it.
     */
    public function test_can_create_and_retrieve_message(): void
    {
        // 1. Create message
        $storeResponse = $this->postJson('/api/messages/store', [
            'target_name' => 'Budi',
            'content' => 'Halo Budi, tetap semangat kawan!'
        ]);

        $storeResponse->assertStatus(200)
                       ->assertJsonPath('status', 'success')
                       ->assertJsonPath('data.target_name', 'Budi')
                       ->assertJsonPath('data.content', 'Halo Budi, tetap semangat kawan!');

        $this->assertDatabaseHas('messages', [
            'target_name' => 'Budi',
            'content' => 'Halo Budi, tetap semangat kawan!'
        ]);

        // 2. Retrieve message
        $searchResponse = $this->getJson('/api/messages/search?name=Budi');
        $searchResponse->assertStatus(200)
                       ->assertJsonCount(1)
                       ->assertJsonPath('0.content', 'Halo Budi, tetap semangat kawan!');
    }

    /**
     * Test validation rules are enforced.
     */
    public function test_cannot_store_empty_message(): void
    {
        $response = $this->postJson('/api/messages/store', [
            'target_name' => '',
            'content' => ''
        ]);

        $response->assertStatus(422)
                 ->assertJsonValidationErrors(['target_name', 'content']);
    }

    /**
     * Test XSS scripts/HTML tags rejection.
     */
    public function test_rejects_html_or_scripts(): void
    {
        // Script tag XSS test
        $response = $this->postJson('/api/messages/store', [
            'target_name' => 'Budi',
            'content' => 'Halo <script>alert("hack")</script> kawan!'
        ]);

        $response->assertStatus(422)
                 ->assertJsonValidationErrors(['content']);

        // Normal HTML tag test
        $response2 = $this->postJson('/api/messages/store', [
            'target_name' => 'Budi',
            'content' => 'Halo <b>Budi</b> kawan!'
        ]);

        $response2->assertStatus(422)
                   ->assertJsonValidationErrors(['content']);
    }

    /**
     * Test case insensitive message search.
     */
    public function test_search_is_case_insensitive(): void
    {
        // Store message for "Budi"
        $this->postJson('/api/messages/store', [
            'target_name' => 'Budi',
            'content' => 'Ini pesan rahasia!'
        ]);

        // Search for "budi"
        $response = $this->getJson('/api/messages/search?name=budi');

        $response->assertStatus(200)
                 ->assertJsonCount(1)
                 ->assertJsonPath('0.content', 'Ini pesan rahasia!');

        // Search for "BUDI"
        $response2 = $this->getJson('/api/messages/search?name=BUDI');

        $response2->assertStatus(200)
                  ->assertJsonCount(1);
    }

    /**
     * Test that mathematical characters and heart emoticons like <3 are allowed.
     */
    public function test_allows_emoticons_and_math(): void
    {
        $response = $this->postJson('/api/messages/store', [
            'target_name' => 'Susi',
            'content' => 'Aku <3 Kamu Budi! Dan 5 < 10.'
        ]);

        $response->assertStatus(200)
                 ->assertJsonPath('status', 'success')
                 ->assertJsonPath('data.content', 'Aku <3 Kamu Budi! Dan 5 < 10.');
    }
}
