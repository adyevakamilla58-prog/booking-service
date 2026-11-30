<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('spheres', function (Blueprint $table) {
            $table->json('gallery')->nullable()->after('img-five');
        });

        $spheres = DB::table('spheres')->get();
        foreach ($spheres as $sphere) {
            $images = array_values(array_filter([
                $sphere->{'img-one'},
                $sphere->{'img-two'},
                $sphere->{'img-three'},
                $sphere->{'img-four'},
                $sphere->{'img-five'},
            ]));

            DB::table('spheres')
                ->where('id', $sphere->id)
                ->update(['gallery' => json_encode($images)]);
        }
    }

    public function down(): void
    {
        Schema::table('spheres', function (Blueprint $table) {
            $table->dropColumn('gallery');
        });
    }
};
