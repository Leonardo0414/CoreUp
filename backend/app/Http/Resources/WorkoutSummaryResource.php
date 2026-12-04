<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Item da lista de treinos (GET /workouts). Espera withCount('workoutExercises').
 */
class WorkoutSummaryResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'letter' => $this->letter,
            'name' => $this->name,
            'level' => $this->level,
            'estimated_minutes' => $this->estimated_minutes,
            'exercises_count' => $this->workout_exercises_count,
        ];
    }
}
