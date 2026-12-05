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
    /**
     * Injeta o serviço de planejamento.
     *
     * @param  PlanningService  $planning
     */
    public function __construct(private readonly PlanningService $planning) {}

    /**
     * Lista as atividades planejadas do intervalo (GET /planned-activities).
     *
     * @param  ListPlannedActivitiesRequest  $request
     * @return AnonymousResourceCollection
     */
    public function index(ListPlannedActivitiesRequest $request): AnonymousResourceCollection
    {
        return PlannedActivityResource::collection(
            $this->planning->between($request->user(), $request->validated('from'), $request->validated('to')),
        );
    }

    /**
     * Cria uma atividade planejada (POST /planned-activities).
     *
     * @param  SavePlannedActivityRequest  $request
     * @return JsonResponse
     */
    public function store(SavePlannedActivityRequest $request): JsonResponse
    {
        $activity = $request->user()->plannedActivities()->create($this->attributes($request));

        return $this->resource($request, $activity)->response()->setStatusCode(Response::HTTP_CREATED);
    }

    /**
     * Atualiza uma atividade planejada (PUT /planned-activities/{activity}).
     *
     * @param  SavePlannedActivityRequest  $request
     * @param  PlannedActivity  $activity
     * @return PlannedActivityResource
     */
    public function update(SavePlannedActivityRequest $request, PlannedActivity $activity): PlannedActivityResource
    {
        $typeChanged = $activity->type !== $request->enum('type', ActivityType::class);
        $activity->update($this->attributes($request) + ($typeChanged ? ['completed_at' => null] : []));

        return $this->resource($request, $activity);
    }

    /**
     * Remove uma atividade planejada (DELETE /planned-activities/{activity}).
     *
     * @param  PlannedActivity  $activity
     * @return Response
     */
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

    /**
     * Desmarca a conclusão da atividade (DELETE /planned-activities/{activity}/complete).
     *
     * @param  Request  $request
     * @param  PlannedActivity  $activity
     * @return PlannedActivityResource
     */
    public function uncomplete(Request $request, PlannedActivity $activity): PlannedActivityResource
    {
        $this->ensureManual($activity);
        $activity->update(['completed_at' => null]);

        return $this->resource($request, $activity);
    }

    /**
     * Garante que a atividade é cardio ou descanso (conclusão manual); senão lança 422.
     *
     * @param  PlannedActivity  $activity
     * @return void
     */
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
        $type = $request->enum('type', ActivityType::class);

        return [
            'date' => $request->validated('date'),
            'type' => $type,
            'workout_id' => $type === ActivityType::Workout ? $request->validated('workout_id') : null,
            'duration_minutes' => $type === ActivityType::Cardio ? $request->validated('duration_minutes') : null,
        ];
    }

    /**
     * Monta o resource da atividade com o status de conclusão.
     *
     * @param  Request  $request
     * @param  PlannedActivity  $activity
     * @return PlannedActivityResource
     */
    private function resource(Request $request, PlannedActivity $activity): PlannedActivityResource
    {
        $activity->load('workout:id,letter,name,estimated_minutes');
        $this->planning->withCompletion($request->user(), $activity->newCollection([$activity]));

        return PlannedActivityResource::make($activity);
    }
}
