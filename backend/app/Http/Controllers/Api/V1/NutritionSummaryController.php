<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Meal\DailySummaryRequest;
use App\Services\NutritionSummaryService;
use Carbon\CarbonImmutable;
use Illuminate\Http\JsonResponse;

class NutritionSummaryController extends Controller
{
    /**
     * Resumo nutricional do dia (GET /nutrition/daily-summary).
     *
     * @param  DailySummaryRequest  $request
     * @param  NutritionSummaryService  $nutrition
     * @return JsonResponse
     */
    public function dailySummary(DailySummaryRequest $request, NutritionSummaryService $nutrition): JsonResponse
    {
        $user = $request->user()->loadMissing('profile');
        $date = CarbonImmutable::parse($request->validated('date') ?? today());

        return response()->json(['data' => $nutrition->daily($user, $date)]);
    }
}
