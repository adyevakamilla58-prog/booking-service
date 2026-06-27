<?php

namespace App\Services;

use App\Models\Promotion;
use Carbon\Carbon;

class PromotionService
{
    public function calculate(array $bookingData, float $spherePrice): array
    {
        $checkIn = Carbon::parse($bookingData['check_in']);
        $checkOut = Carbon::parse($bookingData['check_out']);

        $baseNights = $checkIn->diffInDays($checkOut);
        $basePrice = $baseNights * $spherePrice;

        $finalPrice = $basePrice;
        $appliedPromotion = null;
        $bonusText = null;
        $newCheckOut = $bookingData['check_out'];
        $finalNights = $baseNights;

        $promotions = Promotion::active()->forDates($bookingData['check_in'])->get();

        foreach ($promotions as $promo) {
            if ($promo->type === 'weekday_discount') {
                $dayOfWeek = $checkIn->dayOfWeekIso;
                if ($promo->isWeekdayApplicable($dayOfWeek)) {
                    $finalPrice = $basePrice * (1 - ($promo->value / 100));
                    $appliedPromotion = $promo->title;
                    $bonusText = "Скидка {$promo->value}% (будний день)";
                    break; 
                }
            }
            elseif ($promo->type === 'free_day') {
                $newCheckOut = $checkOut->copy()->addDay()->format('Y-m-d');
                $finalNights = $baseNights + 1;
                $finalPrice = $basePrice;
                $appliedPromotion = $promo->title;
                $bonusText = $promo->bonus_text;
                break;
            }
            elseif ($promo->type === 'fixed_package') {
                $finalPrice = $promo->value;
                $appliedPromotion = $promo->title;
                $bonusText = $promo->bonus_text;
                break;
            }
        }

        return [
            'base_price' => round($basePrice, 2),
            'final_price' => round($finalPrice, 2),
            'applied_promotion' => $appliedPromotion,
            'bonus_text' => $bonusText,
            'updated_check_out' => $newCheckOut,
            'nights' => $finalNights
        ];
    }
}
