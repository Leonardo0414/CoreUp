<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Planning\PlanWeekRequest;
use App\Http\Requests\Planning\UpcomingRequest;
use App\Http\Requests\Planning\WeekSummaryRequest;
use App\Http\Resources\PlannedActivityResource;
use App\Services\PlanningService;
use Carbon\Carbon;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class PlanningController extends Controller
{
    /**
     * Injeta o serviço de planejamento.
     *
     * @param  PlanningService  $planning
     */
    public function __construct(private readonly PlanningService $planning) {}

    /**
     * Lista as próximas atividades (GET /planning/upcoming).
     *
     * @param  UpcomingRequest  $request
     * @return AnonymousResourceCollection
     */
    public function upcoming(UpcomingRequest $request): AnonymousResourceCollection
    {
        return PlannedActivityResource::collection(
            $this->planning->upcoming($request->user(), $request->validated('limit') ?? 4),
        );
    }

    /**
     * Resumo da semana (GET /planning/week-summary).
     *
     * @param  WeekSummaryRequest  $request
     * @return JsonResponse
     */
    public function weekSummary(WeekSummaryRequest $request): JsonResponse
    {
        $start = $request->validated('week_start')
            ? CarbonImmutable::parse($request->validated('week_start'))
            : CarbonImmutable::today()->startOfWeek(Carbon::MONDAY);

        return response()->json(['data' => $this->planning->weekSummary($request->user(), $start)]);
    }

    /**
     * RN-45: semana com atividades e sem confirmação → 409 com a contagem.
     */
    public function planWeek(PlanWeekRequest $request): JsonResponse|AnonymousResourceCollection
    {
        $user = $request->user();
        $start = CarbonImmutable::parse($request->validated('week_start'));
        $existing = $this->planning->countInWeek($user, $start);

        if ($existing > 0 && ! $request->boolean('replace')) {
            return response()->json(['message' => 'Já existem atividades nesta semana.', 'existing_count' => $existing], Response::HTTP_CONFLICT);
        }

        return PlannedActivityResource::collection($this->planning->planWeek($user, $start));
    }
}
