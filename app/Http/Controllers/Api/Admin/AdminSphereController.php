<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\Sphere;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

class AdminSphereController extends Controller
{
    public function index()
    {
        return response()->json(Sphere::orderBy('id')->get());
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name'         => 'required|string|max:255',
            'description'  => 'nullable|string',
            'price'        => 'required|numeric|min:0',
            'persons'      => 'required|integer|min:1',
            'size'         => 'required|numeric|min:1',
            'is_active'    => 'nullable|boolean',
            'is_promo'     => 'nullable|boolean',
            'new_photos'   => 'required|array|min:2',
            'new_photos.*' => 'image|max:5120',
        ], [
            'new_photos.required' => 'Загрузите минимум 2 фотографии для новой сферы.',
            'new_photos.min'      => 'У сферы должно быть минимум 2 фотографии (больше 1).',
        ]);

        $uploadDir = public_path('img/spheres');
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }

        $baseSlug = Str::slug($validated['name']) ?: 'sphere';
        $slug = $baseSlug;
        $counter = 1;
        while (Sphere::where('slug', $slug)->exists()) {
            $slug = $baseSlug . '-' . $counter++;
        }

        $finalGallery = [];
        foreach ($request->file('new_photos', []) as $idx => $file) {
            if ($file && $file->isValid()) {
                $filename = 'sphere_new_' . $idx . '_' . Str::random(8) . '.' . $file->getClientOriginalExtension();
                $file->move($uploadDir, $filename);
                $finalGallery[] = 'spheres/' . $filename;
            }
        }

        if (count($finalGallery) < 2) {
            return response()->json([
                'message' => 'У сферы должно быть минимум 2 фотографии (больше 1).',
            ], 422);
        }

        $sphere = Sphere::create([
            'name'        => $validated['name'],
            'slug'        => $slug,
            'description' => $validated['description'] ?? '',
            'price'       => $validated['price'],
            'persons'     => $validated['persons'],
            'size'        => $validated['size'],
            'is_active'   => $request->boolean('is_active', true),
            'is_promo'    => $request->boolean('is_promo', false),
            'gallery'     => $finalGallery,
            'img-one'     => $finalGallery[0] ?? '',
            'img-two'     => $finalGallery[1] ?? '',
            'img-three'   => $finalGallery[2] ?? '',
            'img-four'    => $finalGallery[3] ?? '',
            'img-five'    => $finalGallery[4] ?? '',
        ]);

        return response()->json([
            'message' => 'Новая сфера успешно добавлена',
            'sphere'  => $sphere,
        ], 201);
    }

    public function update(Request $request, int $id)
    {
        $sphere = Sphere::findOrFail($id);

        $validated = $request->validate([
            'name'              => 'required|string|max:255',
            'description'       => 'nullable|string',
            'price'             => 'required|numeric|min:0',
            'persons'           => 'required|integer|min:1',
            'size'              => 'required|numeric|min:1',
            'is_active'         => 'nullable|boolean',
            'is_promo'          => 'nullable|boolean',
            'existing_photos'   => 'nullable|array',
            'existing_photos.*' => 'nullable|string',
            'new_photos'        => 'nullable|array',
            'new_photos.*'      => 'image|max:5120',
        ]);

        $uploadDir = public_path('img/spheres');
        if (!is_dir($uploadDir)) {
            mkdir($uploadDir, 0755, true);
        }

        $finalGallery = [];
        $existing = $request->input('existing_photos', []);
        $uploaded = $request->file('new_photos', []);

        $maxIndex = max(
            empty($existing) ? -1 : max(array_keys($existing)),
            empty($uploaded) ? -1 : max(array_keys($uploaded))
        );

        for ($i = 0; $i <= $maxIndex; $i++) {
            if (isset($uploaded[$i]) && $uploaded[$i]->isValid()) {
                $file = $uploaded[$i];
                $filename = 'sphere_' . $sphere->id . '_' . $i . '_' . Str::random(6) . '.' . $file->getClientOriginalExtension();
                $file->move($uploadDir, $filename);
                $finalGallery[] = 'spheres/' . $filename;
            } elseif (!empty($existing[$i])) {
                $finalGallery[] = $existing[$i];
            }
        }

        if (count($finalGallery) < 2) {
            return response()->json([
                'message' => 'У сферы должно быть минимум 2 фотографии (больше 1).',
            ], 422);
        }

        $sphere->update([
            'name'        => $validated['name'],
            'description' => $validated['description'] ?? '',
            'price'       => $validated['price'],
            'persons'     => $validated['persons'],
            'size'        => $validated['size'],
            'is_active'   => $request->boolean('is_active', true),
            'is_promo'    => $request->boolean('is_promo', false),
            'gallery'     => $finalGallery,
            'img-one'     => $finalGallery[0] ?? '',
            'img-two'     => $finalGallery[1] ?? '',
            'img-three'   => $finalGallery[2] ?? '',
            'img-four'    => $finalGallery[3] ?? '',
            'img-five'    => $finalGallery[4] ?? '',
        ]);

        return response()->json([
            'message' => 'Сфера успешно обновлена',
            'sphere'  => $sphere->fresh(),
        ]);
    }

    public function toggleActive(int $id)
    {
        $sphere = Sphere::findOrFail($id);
        $sphere->update(['is_active' => !$sphere->is_active]);

        return response()->json([
            'message' => $sphere->is_active ? 'Сфера опубликована на сайте' : 'Сфера скрыта с сайта',
            'sphere'  => $sphere,
        ]);
    }
}
