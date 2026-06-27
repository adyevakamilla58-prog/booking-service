<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use App\Models\Sphere;

class SphereSeeder extends Seeder
{
    public function run(): void
    {
        DB::statement('SET FOREIGN_KEY_CHECKS=0;');

        DB::table('bookings')->truncate();
        Sphere::truncate();

        DB::statement('SET FOREIGN_KEY_CHECKS=1;');

        $spheres = [
            [
                'name' => 'Сфера №1: Уют и комфорт',
                'slug' => 'sfera-1-uyut-i-komfort',
                'description' => 'Идеальный вариант для спокойного отдыха. Внутри вас ждут две двуспальные кровати, камин и теплый санузел с душем. По всей площади работает теплый пол. Есть мини-кухня (чайник, холодильник, микроволновка, посуда на 4-х человек) и кондиционер. Рядом с вашей сферой оборудован мангал с решеткой для гриля.',
                'price' => 6200.00,
                'persons' => 4,
                'size' => 30.00,
                'img-one' => 'img/sphere-2/0.jfif',
                'img-two' => 'img/sphere-2/13f.jfif',
                'img-three' => 'img/sphere-2/16f.jfif',
                'img-four' => 'img/sphere-2/48f.jfif',
                'img-five' => 'img/sphere-1/g.jpg',
                'is_active' => true,
                'is_promo' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Сфера №2: Семейный отдых',
                'slug' => 'sfera-2-semeynyj-otdyh',
                'description' => 'Просторная сфера для комфортного отдыха с близкими. Оборудована двумя двуспальными кроватями, камином и теплым санузлом с душем. К вашим услугам мини-кухня с холодильником, микроволновкой и посудой на 4 персоны. На территории предоставляется мангал. В летний период к сфере комплектуется джакузи.',
                'price' => 6500.00,
                'persons' => 4,
                'size' => 35.00,
                'img-one' => 'img/sphere-2/0.jfif',
                'img-two' => 'img/sphere-2/13f.jfif',
                'img-three' => 'img/sphere-2/16f.jfif',
                'img-four' => 'img/sphere-2/48f.jfif',
                'img-five' => 'img/sphere-2/gj_E.jpg',
                'is_active' => true,
                'is_promo' => false,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Сфера №3: Романтический вечер',
                'slug' => 'sfera-3-romanticheskij-vecher',
                'description' => 'Стильная сфера с панорамными видами для незабываемого вечера. Внутри: две удобные двуспальные кровати, камин, теплый пол и санузел с душем. Полностью укомплектованная мини-кухня (СВЧ, холодильник, чайник, посуда) и кондиционер обеспечат максимальный комфорт. Дополнительное размещение запрещено.',
                'price' => 6500.00,
                'persons' => 4,
                'size' => 35.00,
                'img-one' => 'img/sphere-2/0.jfif',
                'img-two' => 'img/sphere-2/13f.jfif',
                'img-three' => 'img/sphere-2/16f.jfif',
                'img-four' => 'img/sphere-2/48f.jfif',
                'img-five' => 'img/sphere-2/Sbw.jpg',
                'is_active' => true,
                'is_promo' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Сфера №4: Панорамный вид',
                'slug' => 'sfera-4-panoramnyj-vid',
                'description' => 'Наслаждайтесь красотой природы, не отказывая себе в комфорте. Сфера вмещает до 4-х человек и оснащена двумя двуспальными кроватями, камином и теплым полом. В распоряжении гостей мини-кухня, кондиционер, теплый санузел и собственный мангал у сферы. Постельное белье и полотенца меняются после каждых гостей.',
                'price' => 6500.00,
                'persons' => 4,
                'size' => 35.00,
                'img-one' => 'img/sphere-2/0.jfif',
                'img-two' => 'img/sphere-2/13f.jfif',
                'img-three' => 'img/sphere-2/16f.jfif',
                'img-four' => 'img/sphere-2/48f.jfif',
                'img-five' => 'img/sphere-2/FGo.jpg',
                'is_active' => true,
                'is_promo' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
            [
                'name' => 'Сфера №5: Премиум',
                'slug' => 'sfera-5-premium',
                'description' => 'Максимальный комфорт и стильный интерьер для взыскательных гостей. Две двуспальные кровати, камин, теплый пол и санузел с душем. Мини-кухня со всем необходимым (холодильник, микроволновка, чайник, посуда на 4-х). В летний период к сфере комплектуется джакузи. Рядом расположена оленеферма и контактный зоопарк.',
                'price' => 7000.00,
                'persons' => 4,
                'size' => 40.00,
                'img-one' => 'img/sphere-2/0.jfif',
                'img-two' => 'img/sphere-2/13f.jfif',
                'img-three' => 'img/sphere-2/16f.jfif',
                'img-four' => 'img/sphere-2/48f.jfif',
                'img-five' => 'img/sphere-1/2325.png',
                'is_active' => true,
                'is_promo' => true,
                'created_at' => now(),
                'updated_at' => now(),
            ],
        ];

        foreach ($spheres as $sphere) {
            Sphere::create($sphere);
        }
    }
}
