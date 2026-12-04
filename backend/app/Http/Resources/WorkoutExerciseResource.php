<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class WorkoutExerciseResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'position' => $this->position,
            'sets' => $this->sets,
            'reps_min' => $this->reps_min,
            'reps_max' => $this->reps_max,
            'rest_seconds' => $this->rest_seconds,
            'exercise' => [
                'id' => $this->exercise->id,
                'slug' => $this->exercise->slug,
                'name' => $this->exercise->name,
                'unit' => $this->exercise->unit,
                'thumbnail_url' => $this->exercise->thumbnail_url,
            ],
        ];
    }
}
