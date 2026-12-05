<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Goal\SaveGoalRequest;
use App\Http\Resources\GoalResource;
use App\Models\Goal;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

/**
 * {goal} é resolvido pela relação do usuário logado (AppServiceProvider): de outro usuário → 404.
 * RN-41: exatamente uma meta principal; marcar outra desmarca a anterior.
 */
class GoalController extends Controller
{
    /**
     * Lista as metas do usuário (GET /goals).
     *
     * @param  Request  $request
     * @return AnonymousResourceCollection
     */
    public function index(Request $request): AnonymousResourceCollection
    {
        return GoalResource::collection(
            $request->user()->goals()->whereNull('achieved_at')->orderByDesc('is_primary')->orderBy('id')->get(),
        );
    }

    /**
     * Cria uma meta (POST /goals).
     *
     * @param  SaveGoalRequest  $request
     * @return JsonResponse
     */
    public function store(SaveGoalRequest $request): JsonResponse
    {
        $user = $request->user();

        $goal = DB::transaction(function () use ($request, $user) {
            $goal = $user->goals()->create($this->attributes($request) + ['is_primary' => false]);
            $hasPrimary = $user->goals()->where('is_primary', true)->exists();

            if ($request->boolean('is_primary') || ! $hasPrimary) {
                $this->makePrimaryFor($user, $goal);
            }

            return $goal;
        });

        return GoalResource::make($goal)->response()->setStatusCode(Response::HTTP_CREATED);
    }

    /**
     * `is_primary: false` na principal é ignorado (D-86): troca só elegendo outra.
     */
    public function update(SaveGoalRequest $request, Goal $goal): GoalResource
    {
        DB::transaction(function () use ($request, $goal) {
            $goal->update($this->attributes($request));

            if ($request->boolean('is_primary')) {
                $this->makePrimaryFor($request->user(), $goal);
            }
        });

        return GoalResource::make($goal);
    }

    /**
     * Define a meta como principal (POST /goals/{goal}/make-primary).
     *
     * @param  Request  $request
     * @param  Goal  $goal
     * @return GoalResource
     */
    public function makePrimary(Request $request, Goal $goal): GoalResource
    {
        DB::transaction(fn () => $this->makePrimaryFor($request->user(), $goal));

        return GoalResource::make($goal);
    }

    /**
     * Remove uma meta (DELETE /goals/{goal}).
     *
     * @param  Goal  $goal
     * @return Response
     */
    public function destroy(Goal $goal): Response
    {
        Gate::authorize('delete', $goal);
        $goal->delete();

        return response()->noContent();
    }

    /**
     * Marca a meta como principal e desmarca as demais do usuário.
     *
     * @param  User  $user
     * @param  Goal  $goal
     * @return void
     */
    private function makePrimaryFor(User $user, Goal $goal): void
    {
        $user->goals()->whereKeyNot($goal->id)->where('is_primary', true)->update(['is_primary' => false]);
        $goal->update(['is_primary' => true]);
    }

    /**
     * @return array<string, mixed>
     */
    private function attributes(SaveGoalRequest $request): array
    {
        $continuous = $request->boolean('is_continuous');

        return [
            'title' => $request->validated('title'),
            'type' => $request->validated('type'),
            'target_value' => $request->validated('target_value'),
            'is_continuous' => $continuous,
            'due_date' => $continuous ? null : $request->validated('due_date'),
        ];
    }
}
