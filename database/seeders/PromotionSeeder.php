<?php

namespace Database\Seeders;

use App\Models\Promotion;
use Illuminate\Database\Seeder;

class PromotionSeeder extends Seeder
{
    public function run(): void
    {
        // Очищаем таблицу перед заполнением, чтобы не было дубликатов
        Promotion::truncate();

        // Акция 1: +1 день
        Promotion::create([
            'title' => 'Дополнительный день в подарок',
            'description' => 'Выбирайте любые удобные для вас даты с 12 по 30 января — и получите ещё один день полноценного отдыха в подарок!',
            'type' => 'free_day',
            'is_active' => true,
            'starts_at' => '2026-01-12',
            'ends_at' => '2026-01-30',
            'bonus_text' => '+1 день отдыха в подарок',
        ]);

        // Акция 2: Скидка 20% в будни
        Promotion::create([
            'title' => 'Скидка 20% в будние дни',
            'description' => 'С 1 февраля приглашаем вас в особые дни за 20% скидкой! Понедельник, вторник, среда, четверг - скидка 20% на все сферы.',
            'type' => 'weekday_discount',
            'is_active' => true,
            'starts_at' => '2026-02-01',
            'ends_at' => '2027-12-31',
            'value' => 20.00,
            'applicable_days' => [1, 2, 3, 4], // Laravel сам сделает json_encode благодаря $casts в модели!
        ]);

        // Акция 3: Оплата Долями
        Promotion::create([
            'title' => 'Оплата Долями',
            'description' => 'Отдыхай сейчас, плати потом! Оплатить отдых в глэмпинге можно «ДОЛЯМИ».',
            'type' => 'payment_info',
            'is_active' => true,
            'starts_at' => '2026-01-01',
            'ends_at' => '2027-12-31',
            'bonus_text' => 'Доступна оплата Долями',
        ]);

        // Акция 4: Фиксированный пакет
        Promotion::create([
            'title' => 'Романтический вечер 14 февраля',
            'description' => 'Устрой романтический вечер своей второй половинке в супер Атмосферном месте. При бронировании сферы ужин от Кафе-парка «Теремок» в подарок!',
            'type' => 'fixed_package',
            'is_active' => true,
            'starts_at' => '2026-02-14',
            'ends_at' => '2026-02-14',
            'value' => 10000.00,
            'bonus_text' => 'Ужин от Кафе-парка «Теремок» в подарок',
        ]);
    }
}
