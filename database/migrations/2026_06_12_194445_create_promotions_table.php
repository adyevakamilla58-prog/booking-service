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

            $table->enum('type', [
                'free_day',       
                'weekday_discount',   
                'payment_info',      
                'fixed_package'     
            ])->default('payment_info');

            $table->boolean('is_active')->default(true);
            $table->date('starts_at');
            $table->date('ends_at');

            $table->decimal('value', 8, 2)->nullable(); 

            $table->json('applicable_days')->nullable();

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
