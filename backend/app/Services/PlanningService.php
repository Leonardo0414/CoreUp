<?php

namespace App\Services;

use App\Enums\ActivityType;
use App\Enums\SessionStatus;
use App\Models\PlannedActivity;
use App\Models\RoutineActivity;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\DB;

/**
 * Tela Planejamento: RN-44 a RN-49, M18, M19, M29.
 * Semanas seg–dom com startOfWeek(MONDAY) (D-73).
 */
class PlanningService
{
    /** Ordem dos tipos em listas (M29). */
    public const TYPE_ORDER = ['workout', 'diet', 'cardio', 'rest'];

    /**
     * Atividades do intervalo, com `completed` derivado (RN-49).
     *
     * @return Collection<int, PlannedActivity>
     */
    public function between(User $user, string $from, string $to): Collection
    {
        $activities = $user->plannedActivities()
            ->with('workout:id,letter,name,estimated_minutes')
            ->whereBetween('date', [$from, $to])
            ->orderBy('date')
            ->orderByRaw($this->typeOrderSql())
            ->get();

        return $this->withCompletion($user, $activities);
    }

    /**
     * M29: próximas N atividades a partir de hoje, ordem data → tipo.
     *
     * @return Collection<int, PlannedActivity>
     */
    public function upcoming(User $user, int $limit): Collection
    {
        return $user->plannedActivities()
            ->with('workout:id,letter,name,estimated_minutes')
            ->where('date', '>=', CarbonImmutable::today()->toDateString())
            ->orderBy('date')
            ->orderByRaw($this->typeOrderSql())
            ->limit($limit)
            ->get();
    }

    /**
     * M18 e M19 de uma semana de 7 dias a partir de $start.
     *
     * @return array<string, mixed>
     */
    public function weekSummary(User $user, CarbonImmutable $start): array
    {
        $end = $start->addDays(6);
        $activities = $this->between($user, $start->toDateString(), $end->toDateString());
        $today = CarbonImmutable::today();

        $byType = fn (ActivityType $type) => $activities->where('type', $type);
        $completed = $activities
            ->filter(fn (PlannedActivity $a) => $a->date->lte($today) && $a->completed)
            ->count();

        return [
            'week_start' => $start->toDateString(),
            'week_end' => $end->toDateString(),
            'completed_percent' => $activities->isEmpty() ? 0 : (int) round($completed / $activities->count() * 100),
            'workouts' => [
                'count' => $byType(ActivityType::Workout)->count(),
                'letters' => $byType(ActivityType::Workout)->pluck('workout.letter')->filter()->unique()->sort()->values()->all(),
            ],
            'cardio_sessions' => $byType(ActivityType::Cardio)->count(),
            'diet_days' => $byType(ActivityType::Diet)->unique(fn ($a) => $a->date->toDateString())->count(),
            'rest_days' => $byType(ActivityType::Rest)->unique(fn ($a) => $a->date->toDateString())->count(),
        ];
    }

    /**
     * Quantidade de atividades planejadas na semana iniciada em $start.
     *
     * @param User $user
     * @param CarbonImmutable $start
     * @return int
     */
    public function countInWeek(User $user, CarbonImmutable $start): int
    {
        return $user->plannedActivities()
            ->whereBetween('date', [$start->toDateString(), $start->addDays(6)->toDateString()])
            ->count();
    }

    /**
     * RN-45: substitui a semana pelo modelo "Minha rotina".
     *
     * @return Collection<int, PlannedActivity>
     */
    public function planWeek(User $user, CarbonImmutable $start): Collection
    {
        $end = $start->addDays(6);

        DB::transaction(function () use ($user, $start, $end) {
            $user->plannedActivities()->whereBetween('date', [$start->toDateString(), $end->toDateString()])->delete();

            $rows = $user->routineActivities()->get()->map(fn (RoutineActivity $r) => [
                'date' => $start->addDays($r->weekday - 1)->toDateString(),
                'type' => $r->type,
                'workout_id' => $r->workout_id,
                'duration_minutes' => $r->duration_minutes,
            ]);

            $user->plannedActivities()->createMany($rows->all());
        });

        return $this->between($user, $start->toDateString(), $end->toDateString());
    }

    /**
     * RN-49: workout ⇐ sessão concluída no dia; diet ⇐ refeição no dia; cardio/rest ⇐ completed_at.
     * Duas consultas para qualquer quantidade de atividades (sem N+1).
     *
     * @param  Collection<int, PlannedActivity>  $activities
     * @return Collection<int, PlannedActivity>
     */
    public function withCompletion(User $user, Collection $activities): Collection
    {
        if ($activities->isEmpty()) {
            return $activities;
        }

        $from = $activities->min('date')->toImmutable()->startOfDay();
        $to = $activities->max('date')->toImmutable()->endOfDay();

        $workoutDays = $user->workoutSessions()
            ->where('status', SessionStatus::Completed)
            ->whereBetween('started_at', [$from, $to])
            ->pluck('started_at')
            ->map(fn ($at) => $at->toDateString())
            ->flip();

        $mealDays = $user->meals()
            ->whereBetween('eaten_on', [$from->toDateString(), $to->toDateString()])
            ->distinct()
            ->pluck('eaten_on')
            ->map(fn ($day) => substr((string) $day, 0, 10))
            ->flip();

        return $activities->each(function (PlannedActivity $activity) use ($workoutDays, $mealDays) {
            $day = $activity->date->toDateString();
            $activity->completed = match ($activity->type) {
                ActivityType::Workout => $workoutDays->has($day),
                ActivityType::Diet => $mealDays->has($day),
                default => $activity->completed_at !== null,
            };
        });
    }

    /**
     * Trecho SQL que ordena as atividades por tipo (M29).
     *
     * @return string
     */
    private function typeOrderSql(): string
    {
        $cases = collect(self::TYPE_ORDER)->map(fn ($t, $i) => "when '{$t}' then {$i}")->implode(' ');

        return "case type {$cases} end";
    }
}
