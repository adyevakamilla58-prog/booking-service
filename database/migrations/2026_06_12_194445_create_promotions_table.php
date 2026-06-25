<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('promotions', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->text('description');
            $table->string('image')->nullable();

            // Тип акции для удобной логики на бэке
            $table->enum('type', [
                'free_day',           // Акция 1: +1 день
                'weekday_discount',   // Акция 2: скидка 20% в Пн-Чт
                'payment_info',       // Акция 3: информация об оплате (не влияет на цену)
                'fixed_package'       // Акция 4: фиксированная цена + бонус
            ])->default('payment_info');

            $table->boolean('is_active')->default(true);
            $table->date('starts_at');
            $table->date('ends_at');

            // Значение скидки или фиксированной цены
            $table->decimal('value', 8, 2)->nullable(); // 20.00 для 20%, 10000 для пакета

            // Для акций типа weekday_discount: [1,2,3,4] = Пн,Вт,Ср,Чт
            $table->json('applicable_days')->nullable();

            // Текст бонуса (например, "Ужин в Теремке в подарок")
            $table->string('bonus_text')->nullable();

            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('promotions');
    }
};
