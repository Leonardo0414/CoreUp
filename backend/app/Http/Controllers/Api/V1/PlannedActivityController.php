<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\ActivityType;
use App\Http\Controllers\Controller;
use App\Http\Requests\PlannedActivity\ListPlannedActivitiesRequest;
use App\Http\Requests\PlannedActivity\SavePlannedActivityRequest;
use App\Http\Resources\PlannedActivityResource;
use App\Models\PlannedActivity;
use App\Services\PlanningService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Validation\ValidationException;

/**
 * {activity} é resolvido pela relação do usuário logado (AppServiceProvider): de outro usuário → 404.
 */
class PlannedActivityController extends Controller
{
    public function __construct(private PlanningService $planning) {}

    public function index(ListPlannedActivitiesRequest $request): AnonymousResourceCollection
    {
        return PlannedActivityResource::collection(
            $this->planning->between($request->user(), $request->validated('from'), $request->validated('to')),
        );
    }

    public function store(SavePlannedActivityRequest $request): JsonResponse
    {
        $activity = $request->user()->plannedActivities()->create($this->attributes($request));

        return $this->resource($request, $activity)->response()->setStatusCode(Response::HTTP_CREATED);
    }

    public function update(SavePlannedActivityRequest $request, PlannedActivity $activity): PlannedActivityResource
    {
        $typeChanged = $activity->type->value !== $request->validated('type');
        $activity->update($this->attributes($request) + ($typeChanged ? ['completed_at' => null] : []));

        return $this->resource($request, $activity);
    }

    public function destroy(PlannedActivity $activity): Response
    {
        $activity->delete();

        return response()->noContent();
    }

    /**
     * RN-49: só cardio e descanso são marcados manualmente.
     */
    public function complete(Request $request, PlannedActivity $activity): PlannedActivityResource
    {
        $this->ensureManual($activity);
        $activity->update(['completed_at' => $activity->completed_at ?? now()]);

        return $this->resource($request, $activity);
    }

    public function uncomplete(Request $request, PlannedActivity $activity): PlannedActivityResource
    {
        $this->ensureManual($activity);
        $activity->update(['completed_at' => null]);

        return $this->resource($request, $activity);
    }

    private function ensureManual(PlannedActivity $activity): void
    {
        if (! in_array($activity->type, [ActivityType::Cardio, ActivityType::Rest], true)) {
            throw ValidationException::withMessages(['type' => 'Esta atividade é concluída automaticamente.']);
        }
    }

    /**
     * @return array<string, mixed>
     */
    private function attributes(SavePlannedActivityRequest $request): array
    {
        $type = $request->validated('type');

        return [
            'date' => $request->validated('date'),
            'type' => $type,
            'workout_id' => $type === 'workout' ? $request->validated('workout_id') : null,
            'duration_minutes' => $type === 'cardio' ? $request->validated('duration_minutes') : null,
        ];
    }

    private function resource(Request $request, PlannedActivity $activity): PlannedActivityResource
    {
        $activity->load('workout:id,letter,name,estimated_minutes');
        $this->planning->withCompletion($request->user(), $activity->newCollection([$activity]));

        return PlannedActivityResource::make($activity);
    }
}
