<?php

namespace App\Http\Resources;

use App\Enums\Gender;
use App\Services\BmiCalculator;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Tela Perfil (User com `profile` e `latestBodyMeasurement` carregados).
 * Peso/IMC pela avaliação mais recente (RN-28): mesmos valores da Evolução.
 */
class ProfileResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $profile = $this->profile;
        $measurement = $this->latestBodyMeasurement;
        $weight = $measurement === null ? null : (float) $measurement->weight_kg;
        $height = $profile?->height_m === null ? null : (float) $profile->height_m;
        $bmi = BmiCalculator::calculate($weight, $height);

        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'avatar_url' => $profile?->avatar_url,
            'is_premium' => (bool) $profile?->is_premium,
            'gender' => $profile?->gender ?? Gender::NotInformed,
            'birth_date' => $profile?->birth_date?->toDateString(),
            'age' => $profile?->birth_date?->age, // RN-17: anos completos até hoje
            'location' => $profile?->location,
            'training_plan' => $profile?->training_plan,
            'daily_calorie_goal' => $profile?->daily_calorie_goal ?? 2000,
            'weekly_workout_goal' => $profile?->weekly_workout_goal ?? 5,
            'measurements' => [
                'weight_kg' => $weight,
                'height_m' => $height,
                'bmi' => $bmi,
                'bmi_category' => BmiCalculator::category($bmi),
                'measured_at' => $measurement?->measured_at->toDateString(),
            ],
        ];
    }
}
