<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Sphere;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BookingApiTest extends TestCase
{
    use RefreshDatabase;

    private User $user;
    private Sphere $sphere;

    protected function setUp(): void
    {
        parent::setUp();
        $this->user = User::factory()->create();
        $this->sphere = Sphere::factory()->create(['persons' => 4]);
    }

    /** @test */
    public function user_can_create_a_new_booking()
    {
        $payload = [
            'sphere_id' => $this->sphere->id,
            'check_in' => '2026-12-01',
            'check_out' => '2026-12-05',
            'persons' => 2,
        ];

        $response = $this->actingAs($this->user)->postJson('/api/bookings', $payload);

        $response->assertStatus(201);

        $response->assertJsonStructure(['id', 'user_id', 'sphere_id', 'status']);

        $this->assertDatabaseHas('bookings', [
            'user_id' => $this->user->id,
            'status' => 'new'
        ]);
    }

    /** @test */
    public function user_cannot_create_booking_if_capacity_exceeded()
    {
        $payload = [
            'sphere_id' => $this->sphere->id,
            'check_in' => '2026-12-01',
            'check_out' => '2026-12-05',
            'persons' => 10, 
        ];

        $response = $this->actingAs($this->user)->postJson('/api/bookings', $payload);

        $response->assertStatus(422);
        $response->assertJson(['error' => 'Превышена вместимость сферы']);
    }
}
