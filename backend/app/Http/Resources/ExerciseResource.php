<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Item do catálogo (GET /exercises).
 */
class ExerciseResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'name' => $this->name,
            'unit' => $this->unit,
            'thumbnail_url' => $this->thumbnail_url,
            'muscle_groups' => MuscleGroupResource::collection($this->whenLoaded('muscleGroups')),
        ];
    }
}
