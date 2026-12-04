<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\RoutineActivity\SaveRoutineRequest;
use App\Http\Resources\RoutineActivityResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Support\Facades\DB;

/**
 * "Minha rotina" (RN-46): modelo semanal substituído por inteiro.
 */
class RoutineActivityController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        return $this->list($request);
    }

    public function update(SaveRoutineRequest $request): AnonymousResourceCollection
    {
        DB::transaction(function () use ($request) {
            $user = $request->user();
            $user->routineActivities()->delete();
            $user->routineActivities()->createMany(collect($request->validated('activities'))->map(fn (array $a) => [
                'weekday' => $a['weekday'],
                'type' => $a['type'],
                'workout_id' => $a['type'] === 'workout' ? $a['workout_id'] : null,
                'duration_minutes' => $a['type'] === 'cardio' ? ($a['duration_minutes'] ?? null) : null,
            ])->all());
        });

        return $this->list($request);
    }

    private function list(Request $request): AnonymousResourceCollection
    {
        return RoutineActivityResource::collection(
            $request->user()->routineActivities()
                ->with('workout:id,letter')
                ->orderBy('weekday')
                ->orderByRaw("case type when 'workout' then 0 when 'diet' then 1 when 'cardio' then 2 else 3 end")
                ->get(),
        );
    }
}
