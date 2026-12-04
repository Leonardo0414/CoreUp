<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Evolution\EvolutionPeriodRequest;
use App\Services\EvolutionService;
use Illuminate\Http\JsonResponse;

class EvolutionController extends Controller
{
    public function __construct(private EvolutionService $evolution) {}

    public function overview(EvolutionPeriodRequest $request): JsonResponse
    {
        $user = $request->user()->loadMissing('profile');

        return response()->json(['data' => $this->evolution->overview($user, $request->period())]);
    }

    public function weightChart(EvolutionPeriodRequest $request): JsonResponse
    {
        return response()->json(['data' => $this->evolution->weightChart($request->user(), $request->period())]);
    }

    public function workoutFrequency(EvolutionPeriodRequest $request): JsonResponse
    {
        return response()->json(['data' => $this->evolution->workoutFrequency($request->user(), (int) $request->period())]);
    }

    public function monthlyPerformance(EvolutionPeriodRequest $request): JsonResponse
    {
        return response()->json(['data' => $this->evolution->monthlyPerformance($request->user(), (int) $request->period())]);
    }
}
