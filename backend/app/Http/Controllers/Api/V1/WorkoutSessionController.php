<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\WorkoutSession\ListWorkoutSessionsRequest;
use App\Http\Requests\WorkoutSession\StartWorkoutSessionRequest;
use App\Http\Resources\WorkoutSessionResource;
use App\Models\WorkoutSession;
use App\Services\WorkoutSessionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

/**
 * {session} é resolvido pela relação do usuário logado (AppServiceProvider): de outro usuário → 404.
 */
class WorkoutSessionController extends Controller
{
    /**
     * Injeta o serviço de sessões de treino.
     *
     * @param  WorkoutSessionService  $sessions
     */
    public function __construct(private readonly WorkoutSessionService $sessions) {}

    /**
     * Lista as sessões de treino (GET /workout-sessions).
     *
     * @param  ListWorkoutSessionsRequest  $request
     * @return AnonymousResourceCollection
     */
    public function index(ListWorkoutSessionsRequest $request): AnonymousResourceCollection
    {
        $this->sessions->expireAbandoned($request->user());

        $sessions = $request->user()->workoutSessions()
            ->when($request->validated('status'), fn ($query, string $status) => $query->where('status', $status))
            ->when($request->validated('from'), fn ($query, string $from) => $query->whereDate('started_at', '>=', $from))
            ->when($request->validated('to'), fn ($query, string $to) => $query->whereDate('started_at', '<=', $to))
            ->latest('started_at')
            ->paginate($request->validated('per_page') ?? 15)
            ->withQueryString();

        return WorkoutSessionResource::collection($sessions);
    }

    /**
     * Retorna a sessão em andamento (GET /workout-sessions/active).
     *
     * @param  Request  $request
     * @return JsonResponse
     */
    public function active(Request $request): JsonResponse
    {
        $session = $this->sessions->active($request->user());

        return response()->json([
            'data' => $session ? WorkoutSessionResource::make($this->withExercises($session)) : null,
        ]);
    }

    /**
     * Inicia uma sessão de treino (POST /workout-sessions).
     *
     * @param  StartWorkoutSessionRequest  $request
     * @return JsonResponse
     */
    public function store(StartWorkoutSessionRequest $request): JsonResponse
    {
        // Treino de outro usuário (ou inexistente) → 404 (RN-57).
        $workout = $request->user()->workouts()->findOrFail($request->validated('workout_id'));

        [$session, $created] = $this->sessions->start($request->user(), $workout);

        return WorkoutSessionResource::make($this->withExercises($session))
            ->response()
            ->setStatusCode($created ? Response::HTTP_CREATED : Response::HTTP_OK);
    }

    /**
     * Detalha uma sessão de treino (GET /workout-sessions/{session}).
     *
     * @param  WorkoutSession  $session
     * @return WorkoutSessionResource
     */
    public function show(WorkoutSession $session): WorkoutSessionResource
    {
        $this->sessions->expireIfAbandoned($session);

        return WorkoutSessionResource::make($this->withExercises($session));
    }

    /**
     * Finaliza a sessão de treino (POST /workout-sessions/{session}/finish).
     *
     * @param  WorkoutSession  $session
     * @return WorkoutSessionResource
     */
    public function finish(WorkoutSession $session): WorkoutSessionResource
    {
        $this->sessions->expireIfAbandoned($session);
        Gate::authorize('update', $session);

        return WorkoutSessionResource::make($this->withExercises($this->sessions->finish($session)));
    }

    /**
     * Cancela a sessão de treino (POST /workout-sessions/{session}/cancel).
     *
     * @param  WorkoutSession  $session
     * @return WorkoutSessionResource
     */
    public function cancel(WorkoutSession $session): WorkoutSessionResource
    {
        $this->sessions->expireIfAbandoned($session);
        Gate::authorize('update', $session);

        return WorkoutSessionResource::make($this->withExercises($this->sessions->cancel($session)));
    }

    /**
     * Carrega os exercícios da sessão.
     *
     * @param  WorkoutSession  $session
     * @return WorkoutSession
     */
    private function withExercises(WorkoutSession $session): WorkoutSession
    {
        return $session->load('workoutSessionExercises.exercise');
    }
}
