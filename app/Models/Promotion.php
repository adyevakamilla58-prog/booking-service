<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder; // <-- Правильный Builder от Laravel
use Illuminate\Database\Eloquent\Model;

class Promotion extends Model
{
    protected $fillable = [
        'title',
        'description',
        'image',
        'type',
        'is_active',
        'starts_at',    // Правильное имя колонки (как в миграции и сидере)
        'ends_at',
        'value',
        'applicable_days',
        'bonus_text',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'starts_at' => 'date',
        'ends_at' => 'date',
        'value' => 'decimal:2',
        'applicable_days' => 'array',
    ];

    /**
     * 1. Scope для получения ТОЛЬКО реально активных на данный момент акций
     */
    public function scopeActive(Builder $query): Builder
    {
        $today = now()->toDateString();

        return $query->where('is_active', true)
            ->where('starts_at', '<=', $today)
            ->where('ends_at', '>=', $today);
    }

    /**
     * 2. ВОТ ЭТОГО МЕТОДА НЕ ХВАТАЛО!
     * Именно его вызывает PromotionService через ->forDates()
     */
    public function scopeForDates(Builder $query, string $checkIn): Builder
    {
        return $query->where('starts_at', '<=', $checkIn)
            ->where('ends_at', '>=', $checkIn);
    }

    /**
     * 3. Проверка применимости акции для будних дней
     */
    public function isWeekdayApplicable(int $day): bool
    {
        if ($this->type !== 'weekday_discount') {
            return false;
        }
        return in_array($day, $this->applicable_days);
    }
}
