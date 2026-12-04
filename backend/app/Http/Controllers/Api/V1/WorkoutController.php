<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Workout\SaveWorkoutRequest;
use App\Http\Resources\WorkoutResource;
use App\Http\Resources\WorkoutSummaryResource;
use App\Models\Workout;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

/**
 * {workout} é resolvido pela relação do usuário logado (AppServiceProvider): de outro usuário → 404.
 */
class WorkoutController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $workouts = $request->user()->workouts()
            ->withCount('workoutExercises')
            ->orderBy('letter')
            ->get();

        return WorkoutSummaryResource::collection($workouts);
    }

    public function show(Workout $workout): WorkoutResource
    {
        return WorkoutResource::make($workout->load('workoutExercises.exercise'));
    }

    public function store(SaveWorkoutRequest $request): JsonResponse
    {
        $workout = DB::transaction(function () use ($request) {
            $workout = $request->user()->workouts()->create($request->safe()->except('exercises'));
            $this->syncExercises($workout, $request->validated('exercises'));

            return $workout;
        });

        return WorkoutResource::make($workout->load('workoutExercises.exercise'))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    public function update(SaveWorkoutRequest $request, Workout $workout): WorkoutResource
    {
        DB::transaction(function () use ($request, $workout) {
            $workout->update($request->safe()->except('exercises'));
            $this->syncExercises($workout, $request->validated('exercises'));
        });

        return WorkoutResource::make($workout->load('workoutExercises.exercise'));
    }

    public function destroy(Workout $workout): Response
    {
        // workout_sessions.workout_id é nullOnDelete: o histórico permanece.
        $workout->delete();

        return response()->noContent();
    }

    /**
     * PUT substitui a lista inteira; a ordem do array define position.
     *
     * @param  array<int, array<string, int>>  $exercises
     */
    private function syncExercises(Workout $workout, array $exercises): void
    {
        $workout->workoutExercises()->delete();

        $workout->workoutExercises()->createMany(array_map(fn (array $item, int $index) => [
            'exercise_id' => $item['exercise_id'],
            'position' => $index + 1,
            'sets' => $item['sets'],
            'reps_min' => $item['reps_min'],
            'reps_max' => $item['reps_max'],
            'rest_seconds' => $item['rest_seconds'],
        ], array_values($exercises), array_keys(array_values($exercises))));
    }
}
