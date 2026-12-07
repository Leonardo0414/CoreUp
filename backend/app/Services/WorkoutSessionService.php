<?php

namespace App\Services;

use App\Enums\ExerciseUnit;
use App\Enums\SessionStatus;
use App\Models\User;
use App\Models\Workout;
use App\Models\WorkoutSession;
use App\Models\WorkoutSessionExercise;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

/**
 * Regras da sessão de treino: RN-32 (iniciar/retomar), RN-33 (finalizar/cancelar),
 * RN-34 (abandono após 4 h) e RN-35 (volume de carga).
 */
class WorkoutSessionService
{
    public const ABANDON_AFTER_HOURS = 4;

    /**
     * RN-34: sessões em andamento há mais de 4 h viram canceladas na próxima consulta.
     */
    public function expireAbandoned(User $user): void
    {
        $user->workoutSessions()
            ->where('status', SessionStatus::InProgress)
            ->where('started_at', '<', now()->subHours(self::ABANDON_AFTER_HOURS))
            ->update(['status' => SessionStatus::Canceled, 'updated_at' => now()]);
    }

    /**
     * Expira a sessão se estiver abandonada.
     *
     * @param WorkoutSession $session
     * @return void
     */
    public function expireIfAbandoned(WorkoutSession $session): void
    {
        if ($session->status === SessionStatus::InProgress
            && $session->started_at->lt(now()->subHours(self::ABANDON_AFTER_HOURS))) {
            $session->update(['status' => SessionStatus::Canceled]);
        }
    }

    /**
     * Sessão em andamento do usuário, se houver.
     *
     * @param User $user
     * @return WorkoutSession|null
     */
    public function active(User $user): ?WorkoutSession
    {
        $this->expireAbandoned($user);

        return $user->workoutSessions()->where('status', SessionStatus::InProgress)->first();
    }

    /**
     * RN-32: retoma a sessão aberta (qualquer treino) ou cria uma nova copiando a prescrição.
     *
     * @return array{0: WorkoutSession, 1: bool} sessão e se foi criada agora
     */
    public function start(User $user, Workout $workout): array
    {
        try {
            return DB::transaction(function () use ($user, $workout) {
                // Serializa inícios simultâneos do mesmo usuário (RN-32).
                $user->newQuery()->whereKey($user->id)->lockForUpdate()->first();

                if ($open = $this->active($user)) {
                    return [$open, false];
                }

                return [$this->create($user, $workout), true];
            });
        } catch (UniqueConstraintViolationException) {
            // Índice parcial unique (user_id) where in_progress: outra requisição criou antes.
            return [$this->active($user), false];
        }
    }

    /**
     * Cria uma nova sessão para o treino.
     *
     * @param User $user
     * @param Workout $workout
     * @return WorkoutSession
     */
    private function create(User $user, Workout $workout): WorkoutSession
    {
        $session = $user->workoutSessions()->create([
            'workout_id' => $workout->id,
            'workout_name' => Str::limit("Treino {$workout->letter} — {$workout->name}", 120, ''),
            'status' => SessionStatus::InProgress,
            'started_at' => now(),
        ]);

        $session->workoutSessionExercises()->createMany(
            $workout->workoutExercises()->get()->map(fn ($item) => [
                'exercise_id' => $item->exercise_id,
                'position' => $item->position,
                'sets' => $item->sets,
                'reps' => $item->reps_max,
            ])->all(),
        );

        return $session;
    }

    /**
     * RN-33 + RN-35: exige ao menos 1 exercício concluído; grava duração e volume.
     */
    public function finish(WorkoutSession $session): WorkoutSession
    {
        return DB::transaction(function () use ($session) {
            // Trava a sessão: dois "finalizar" simultâneos não gravam duas vezes.
            $locked = WorkoutSession::query()->lockForUpdate()->findOrFail($session->id);

            abort_unless($locked->status === SessionStatus::InProgress, 409, 'Esta sessão já foi finalizada.');

            return $this->complete($locked);
        });
    }

    /**
     * Conclui a sessão.
     *
     * @param WorkoutSession $session
     * @return WorkoutSession
     */
    private function complete(WorkoutSession $session): WorkoutSession
    {
        $completed = $session->workoutSessionExercises()->with('exercise')->where('completed', true)->get();

        if ($completed->isEmpty()) {
            throw ValidationException::withMessages([
                'exercises' => 'Marque ao menos um exercício como concluído.',
            ]);
        }

        $finishedAt = now();

        $session->update([
            'status' => SessionStatus::Completed,
            'finished_at' => $finishedAt,
            'duration_minutes' => max(1, (int) $session->started_at->diffInMinutes($finishedAt)),
            'total_volume_kg' => $this->volume($completed),
        ]);

        return $session;
    }

    /**
     * Cancela a sessão.
     *
     * @param WorkoutSession $session
     * @return WorkoutSession
     */
    public function cancel(WorkoutSession $session): WorkoutSession
    {
        $session->update(['status' => SessionStatus::Canceled]);

        return $session;
    }

    /**
     * M24: Σ (séries × repetições × carga) dos concluídos com carga informada; só unit = reps (D-84).
     *
     * @param  iterable<WorkoutSessionExercise>  $exercises
     */
    private function volume(iterable $exercises): float
    {
        $total = 0.0;

        foreach ($exercises as $item) {
            if ($item->load_kg !== null && $item->exercise->unit === ExerciseUnit::Reps) {
                $total += $item->sets * $item->reps * (float) $item->load_kg;
            }
        }

        return round($total, 1);
    }
}
