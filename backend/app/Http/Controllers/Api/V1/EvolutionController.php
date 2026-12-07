<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Evolution\EvolutionPeriodRequest;
use App\Services\EvolutionService;
use Illuminate\Http\JsonResponse;

class EvolutionController extends Controller
{
    /**
     * Injeta o serviço de evolução.
     *
     * @param  EvolutionService  $evolution
     */
    public function __construct(private readonly EvolutionService $evolution) {}

    /**
     * Resumo da evolução no período (GET /evolution/overview).
     *
     * @param  EvolutionPeriodRequest  $request
     * @return JsonResponse
     */
    public function overview(EvolutionPeriodRequest $request): JsonResponse
    {
        $user = $request->user()->loadMissing('profile');

        return response()->json(['data' => $this->evolution->overview($user, $request->period())]);
    }

    /**
     * Série do gráfico de peso (GET /evolution/weight-chart).
     *
     * @param  EvolutionPeriodRequest  $request
     * @return JsonResponse
     */
    public function weightChart(EvolutionPeriodRequest $request): JsonResponse
    {
        return response()->json(['data' => $this->evolution->weightChart($request->user(), $request->period())]);
    }

    /**
     * Frequência de treinos no período (GET /evolution/workout-frequency).
     *
     * @param  EvolutionPeriodRequest  $request
     * @return JsonResponse
     */
    public function workoutFrequency(EvolutionPeriodRequest $request): JsonResponse
    {
        return response()->json(['data' => $this->evolution->workoutFrequency($request->user(), (int) $request->period())]);
    }

    /**
     * Desempenho mensal (GET /evolution/monthly-performance).
     *
     * @param  EvolutionPeriodRequest  $request
     * @return JsonResponse
     */
    public function monthlyPerformance(EvolutionPeriodRequest $request): JsonResponse
    {
        return response()->json(['data' => $this->evolution->monthlyPerformance($request->user(), (int) $request->period())]);
    }
}
