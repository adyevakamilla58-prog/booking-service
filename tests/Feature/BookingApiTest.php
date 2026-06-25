<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\Sphere;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class BookingApiTest extends TestCase
{
    // 1. Подключаем очистку БД перед каждым тестом
    use RefreshDatabase;

    private User $user;
    private Sphere $sphere;

    // 2. Метод setUp() выполняется ПЕРЕД КАЖДЫМ отдельным тестом (методом с @test)
    protected function setUp(): void
    {
        parent::setUp();

        // Arrange (Глобальная подготовка): Создаем сущности, которые понадобятся во всех тестах
        $this->user = User::factory()->create();
        // Создаем сферу с вместимостью 4 человека
        $this->sphere = Sphere::factory()->create(['persons' => 4]);
    }

    /** @test */
    public function user_can_create_a_new_booking()
    {
        // --- ARRANGE (Подготовка) ---
        $payload = [
            'sphere_id' => $this->sphere->id,
            'check_in' => '2026-12-01',
            'check_out' => '2026-12-05',
            'persons' => 2,
        ];

        // --- ACT (Действие) ---
        // actingAs() имитирует авторизацию (аналог Bearer token в Postman)
        // postJson() отправляет POST запрос с JSON-телом
        $response = $this->actingAs($this->user)->postJson('/api/bookings', $payload);

        // --- ASSERT (Проверка) ---
        // 1. Проверяем HTTP-статус
        $response->assertStatus(201);

        // 2. Проверяем, что в ответе есть нужные ключи
        $response->assertJsonStructure(['id', 'user_id', 'sphere_id', 'status']);

        // 3. Проверяем, что данные реально записались в базу данных с правильным статусом
        $this->assertDatabaseHas('bookings', [
            'user_id' => $this->user->id,
            'status' => 'new'
        ]);
    }

    /** @test */
    public function user_cannot_create_booking_if_capacity_exceeded()
    {
        // --- ARRANGE ---
        $payload = [
            'sphere_id' => $this->sphere->id,
            'check_in' => '2026-12-01',
            'check_out' => '2026-12-05',
            'persons' => 10, // Пытаемся забронировать на 10 человек, а вместимость 4
        ];

        // --- ACT ---
        $response = $this->actingAs($this->user)->postJson('/api/bookings', $payload);

        // --- ASSERT ---
        // Проверяем, что контроллер поймал исключение из сервиса и вернул 422
        $response->assertStatus(422);
        // Проверяем точный текст ошибки из вашего CreateBookingService
        $response->assertJson(['error' => 'Превышена вместимость сферы']);
    }
}
