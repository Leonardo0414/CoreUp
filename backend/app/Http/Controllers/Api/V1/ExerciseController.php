<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Exercise\ListExercisesRequest;
use App\Http\Requests\Exercise\ShowExerciseRequest;
use App\Http\Resources\ExerciseDetailResource;
use App\Http\Resources\ExerciseResource;
use App\Models\Exercise;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ExerciseController extends Controller
{
    public function index(ListExercisesRequest $request): AnonymousResourceCollection
    {
        $exercises = Exercise::query()
            ->with('muscleGroups')
            ->when($request->validated('search'), fn ($query, string $search) => $query->whereLike('name', '%'.addcslashes($search, '\\%_').'%'))
            ->when($request->validated('muscle_group'), fn ($query, string $slug) => $query->whereRelation('muscleGroups', 'slug', $slug))
            ->orderBy('name')
            ->get();

        return ExerciseResource::collection($exercises);
    }

    public function show(ShowExerciseRequest $request, Exercise $exercise): ExerciseDetailResource
    {
        $exercise->load('muscleGroups');
        $request->user()->loadMissing('profile');

        $prescription = null;

        if ($workoutId = $request->validated('workout_id')) {
            // Treino de outro usuário (ou inexistente) → 404 (RN-57). Exercício fora do treino → prescription null.
            $prescription = $request->user()->workouts()->findOrFail($workoutId)
                ->workoutExercises()->where('exercise_id', $exercise->id)->first();
        }

        return new ExerciseDetailResource($exercise, $prescription);
    }
}
