<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Sphere extends Model
{
    use HasFactory;
    protected $fillable = [
        'name', 'slug', 'description', 'price', 'persons', 'size',
        'img-one', 'img-two', 'img-three', 'img-four', 'img-five',
        'is_promo', 'is_active'
    ];

    public function bookings()
    {
        return $this->hasMany(Booking::class);
    }
}
