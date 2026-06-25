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
        Schema::create('bookings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('sphere_id')->constrained('spheres')->onDelete('cascade');
            $table->date('check_in');
            $table->date('check_out');

            $table->enum('status', ['new', 'confirmed', 'cancelled'])->default('new');
            $table->text('cancel_reason')->nullable();

            $table->timestamps();

            $table->index(['sphere_id', 'check_in', 'check_out']);
            $table->index(['user_id', 'status']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('bookings');
    }
};
