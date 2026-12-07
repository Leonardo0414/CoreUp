<?php

namespace App\Services;

/**
 * M01 (IMC) e M02 (faixa). RN-26, RN-27.
 */
final class BmiCalculator
{
    /**
     * Calcula o IMC a partir do peso e da altura.
     *
     * @param float|string|null $weightKg
     * @param float|string|null $heightM
     * @return float|null
     */
    public static function calculate(float|string|null $weightKg, float|string|null $heightM): ?float
    {
        if ($weightKg === null || $heightM === null || (float) $heightM <= 0) {
            return null;
        }

        return round((float) $weightKg / ((float) $heightM ** 2), 1);
    }

    /**
     * Compara o IMC já arredondado (M02).
     */
    public static function category(?float $bmi): ?string
    {
        return match (true) {
            $bmi === null => null,
            $bmi < 18.5 => 'underweight',
            $bmi < 25.0 => 'normal',
            $bmi < 30.0 => 'overweight',
            default => 'obese',
        };
    }
}
