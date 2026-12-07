<?php

namespace App\Http\Resources;

use App\Enums\Gender;
use App\Models\Exercise;
use App\Models\WorkoutExercise;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * Detalhe do exercício (telas 04/05). Recebe a prescrição do treino de origem (RN-38), se houver.
 */
class ExerciseDetailResource extends JsonResource
{
    /**
     * Cria o resource com a prescrição opcional do treino de origem.
     */
    public function __construct(Exercise $resource, private readonly ?WorkoutExercise $prescription = null)
    {
        parent::__construct($resource);
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        $gender = $request->user()->profile?->gender;

        return [
            'id' => $this->id,
            'slug' => $this->slug,
            'name' => $this->name,
            'description' => $this->description,
            'unit' => $this->unit,
            'suggested_sets_min' => $this->suggested_sets_min,
            'suggested_sets_max' => $this->suggested_sets_max,
            'suggested_reps_min' => $this->suggested_reps_min,
            'suggested_reps_max' => $this->suggested_reps_max,
            'muscle_groups' => MuscleGroupResource::collection($this->whenLoaded('muscleGroups')),
            'tips' => $this->tips ?? [],
            'media' => [
                'female' => ['image_url' => $this->female_image_url, 'video_url' => $this->female_video_url],
                'male' => ['image_url' => $this->male_image_url, 'video_url' => $this->male_video_url],
            ],
            // RN-37 / D-05: male → masculina; female e not_informed → feminina.
            'default_version' => $gender === Gender::Male ? 'male' : 'female',
            'prescription' => $this->prescription ? [
                'workout_id' => $this->prescription->workout_id,
                'sets' => $this->prescription->sets,
                'reps_min' => $this->prescription->reps_min,
                'reps_max' => $this->prescription->reps_max,
                'rest_seconds' => $this->prescription->rest_seconds,
            ] : null,
        ];
    }
}
