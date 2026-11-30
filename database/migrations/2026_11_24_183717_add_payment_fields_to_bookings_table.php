<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->decimal('total_price', 10, 2)->nullable()->after('check_out');
            $table->string('payment_id')->nullable()->index()->after('status');
            $table->string('payment_status')->default('pending')->after('payment_id');
            $table->text('payment_url')->nullable()->after('payment_status');
            $table->timestamp('paid_at')->nullable()->after('payment_url');
        });
    }

    public function down(): void
    {
        Schema::table('bookings', function (Blueprint $table) {
            $table->dropColumn([
                'total_price',
                'payment_id',
                'payment_status',
                'payment_url',
                'paid_at',
            ]);
        });
    }
};
