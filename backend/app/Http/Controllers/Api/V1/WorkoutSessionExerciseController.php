<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\WorkoutSession\UpdateSessionExerciseRequest;
use App\Http\Resources\WorkoutSessionExerciseResource;
use App\Models\WorkoutSession;
use App\Models\WorkoutSessionExercise;
use App\Services\WorkoutSessionService;
use Illuminate\Support\Facades\Gate;

class WorkoutSessionExerciseController extends Controller
{
    /**
     * Injeta o serviço de sessões de treino.
     *
     * @param  WorkoutSessionService  $sessions
     */
    public function __construct(private readonly WorkoutSessionService $sessions) {}

    /**
     * {sessionExercise} é resolvido dentro da sessão (que é do usuário logado).
     */
    public function update(UpdateSessionExerciseRequest $request, WorkoutSession $session, WorkoutSessionExercise $sessionExercise): WorkoutSessionExerciseResource
    {
        $this->sessions->expireIfAbandoned($session);
        Gate::authorize('update', $session);

        $sessionExercise->update($request->validated());

        return WorkoutSessionExerciseResource::make($sessionExercise->load('exercise'));
    }
}
