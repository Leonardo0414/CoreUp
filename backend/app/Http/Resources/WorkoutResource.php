<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Detalhe do treino. Espera workoutExercises.exercise carregados; a contagem vem da relação (RN-31).
 */
class WorkoutResource extends JsonResource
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
            'description' => $this->description,
            'level' => $this->level,
            'estimated_minutes' => $this->estimated_minutes,
            'image_url' => $this->image_url,
            'exercises_count' => $this->workoutExercises->count(),
            'exercises' => WorkoutExerciseResource::collection($this->workoutExercises),
        ];
    }
}
