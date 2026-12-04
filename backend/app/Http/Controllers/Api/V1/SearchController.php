<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SearchController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $request->validate(['q' => ['required', 'string', 'min:1', 'max:100']]);

        $q = $request->string('q')->trim()->toString();
        $like = "%{$q}%";
        $user = $request->user();

        $workouts = $user->workouts()
            ->where('name', 'ilike', $like)
            ->limit(5)
            ->get(['id', 'letter', 'name']);

        $exercises = \App\Models\Exercise::where('name', 'ilike', $like)
            ->limit(5)
            ->get(['id', 'slug', 'name']);

        $meals = $user->meals()
            ->where(function ($query) use ($like) {
                $query->where('description', 'ilike', $like)
                      ->orWhere('type', 'ilike', $like);
            })
            ->latest('eaten_on')
            ->limit(5)
            ->get(['id', 'type', 'eaten_on', 'description', 'calories']);

        $goals = $user->goals()
            ->where('title', 'ilike', $like)
            ->limit(5)
            ->get(['id', 'title']);

        return response()->json([
            'data' => [
                'workouts' => $workouts,
                'exercises' => $exercises,
                'meals' => $meals,
                'goals' => $goals,
            ],
        ]);
    }
}
