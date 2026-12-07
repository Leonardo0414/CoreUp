<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Meal\ListMealsRequest;
use App\Http\Requests\Meal\SaveMealRequest;
use App\Http\Resources\MealResource;
use App\Models\Meal;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

/**
 * {meal} é resolvido pela relação do usuário logado (AppServiceProvider): de outro usuário → 404.
 */
class MealController extends Controller
{
    /**
     * Lista as refeições do usuário (GET /meals).
     *
     * @param  ListMealsRequest  $request
     * @return AnonymousResourceCollection
     */
    public function index(ListMealsRequest $request): AnonymousResourceCollection
    {
        $meals = $request->user()->meals()->orderBy('eaten_on')->orderBy('eaten_at');

        // ?date: lista do dia, sem paginação, com o total do badge.
        if ($date = $request->validated('date')) {
            $dayMeals = $meals->where('eaten_on', $date)->get();

            return MealResource::collection($dayMeals)->additional([
                'meta' => ['total_calories' => (int) $dayMeals->sum('calories')],
            ]);
        }

        return MealResource::collection(
            $meals->whereBetween('eaten_on', [$request->validated('from'), $request->validated('to')])
                ->paginate($request->validated('per_page') ?? 15)
                ->withQueryString(),
        );
    }

    /**
     * Registra uma refeição (POST /meals).
     *
     * @param  SaveMealRequest  $request
     * @return JsonResponse
     */
    public function store(SaveMealRequest $request): JsonResponse
    {
        $meal = $request->user()->meals()->create($request->mealData());

        return MealResource::make($meal)->response()->setStatusCode(Response::HTTP_CREATED);
    }

    /**
     * Detalha uma refeição (GET /meals/{meal}).
     *
     * @param  Meal  $meal
     * @return MealResource
     */
    public function show(Meal $meal): MealResource
    {
        return MealResource::make($meal);
    }

    /**
     * Atualiza uma refeição (PUT /meals/{meal}).
     *
     * @param  SaveMealRequest  $request
     * @param  Meal  $meal
     * @return MealResource
     */
    public function update(SaveMealRequest $request, Meal $meal): MealResource
    {
        $meal->update($request->mealData());

        return MealResource::make($meal);
    }

    /**
     * Remove uma refeição (DELETE /meals/{meal}).
     *
     * @param  Meal  $meal
     * @return Response
     */
    public function destroy(Meal $meal): Response
    {
        $meal->delete();

        return response()->noContent();
    }
}
