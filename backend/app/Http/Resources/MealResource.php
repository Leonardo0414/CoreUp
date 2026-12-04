<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class MealResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'type' => $this->type,
            'eaten_on' => $this->eaten_on->toDateString(),
            'eaten_at' => substr((string) $this->eaten_at, 0, 5),
            'description' => $this->description,
            'calories' => $this->calories,
            'protein_g' => (float) $this->protein_g,
            'carbs_g' => (float) $this->carbs_g,
            'fat_g' => (float) $this->fat_g,
            'image_url' => $this->image_url,
        ];
    }
}
