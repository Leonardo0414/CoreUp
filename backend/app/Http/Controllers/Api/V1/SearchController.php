<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Search\SearchRequest;
use App\Models\Exercise;
use Illuminate\Http\JsonResponse;

class SearchController extends Controller
{
    private const int RESULTS_PER_GROUP = 5;

    public function index(SearchRequest $request): JsonResponse
    {
        $like = $request->likeTerm();
        $user = $request->user();

        return response()->json([
            'data' => [
                'workouts' => $user->workouts()
                    ->whereLike('name', $like)
                    ->limit(self::RESULTS_PER_GROUP)
                    ->get(['id', 'letter', 'name']),
                'exercises' => Exercise::query()
                    ->whereLike('name', $like)
                    ->limit(self::RESULTS_PER_GROUP)
                    ->get(['id', 'slug', 'name']),
                'meals' => $user->meals()
                    ->where(fn ($query) => $query->whereLike('description', $like)->orWhereLike('type', $like))
                    ->latest('eaten_on')
                    ->limit(self::RESULTS_PER_GROUP)
                    ->get(['id', 'type', 'eaten_on', 'description', 'calories']),
                'goals' => $user->goals()
                    ->whereLike('title', $like)
                    ->limit(self::RESULTS_PER_GROUP)
                    ->get(['id', 'title']),
            ],
        ]);
    }
}
