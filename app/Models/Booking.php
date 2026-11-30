<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Booking extends Model
{
    protected $fillable = [
        'user_id',
        'phone',
        'bitrix_deal_id',
        'sphere_id',
        'check_in',
        'check_out',
        'total_price',
        'status',
        'payment_id',
        'payment_status',
        'payment_url',
        'paid_at',
        'cancel_reason',
    ];

    protected function casts(): array
    {
        return [
            'check_in'    => 'date',
            'check_out'   => 'date',
            'total_price' => 'decimal:2',
            'paid_at'     => 'datetime',
        ];
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function sphere()
    {
        return $this->belongsTo(Sphere::class);
    }

    public static function isAvailable($sphereId, $checkIn, $checkOut, $excludeId = null)
    {
        $query = self::where('sphere_id', $sphereId)
            ->where('status', '!=', 'cancelled')
            ->where(function ($q) use ($checkIn, $checkOut) {
                $q->whereBetween('check_in', [$checkIn, $checkOut])
                    ->orWhereBetween('check_out', [$checkIn, $checkOut])
                    ->orWhere(function ($q) use ($checkIn, $checkOut) {
                        $q->where('check_in', '<=', $checkIn)
                            ->where('check_out', '>=', $checkOut);
                    });
            });

        if ($excludeId) {
            $query->where('id', '!=', $excludeId);
        }

        return $query->count() === 0;
    }
}
