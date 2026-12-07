<?php

namespace App\Services;

use App\Enums\ActivityType;
use App\Enums\SessionStatus;
use App\Models\PlannedActivity;
use App\Models\User;
use Carbon\Carbon;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;

/**
 * Tela Início: M11–M17, M20, M21; RN-36, RN-51 a RN-55.
 * Semanas seg–dom com startOfWeek(MONDAY) (D-73). Compõe PlanningService, EvolutionService e WorkoutSessionService.
 */
class DashboardService
{
    /**
     * Injeta os serviços usados no dashboard.
     *
     * @param PlanningService $planning
     * @param EvolutionService $evolution
     * @param WorkoutSessionService $sessions
     */
    public function __construct(
        private PlanningService $planning,
        private EvolutionService $evolution,
        private WorkoutSessionService $sessions,
    ) {}

    /**
     * @return array<string, mixed>
     */
    public function build(User $user): array
    {
        $user->loadMissing('profile');
        $today = CarbonImmutable::today();
        $weekStart = $today->startOfWeek(Carbon::MONDAY);
        $weekEnd = $weekStart->addDays(6);

        $weekSessions = $user->workoutSessions()
            ->where('status', SessionStatus::Completed)
            ->whereBetween('started_at', [$weekStart->startOfDay(), min($weekEnd->endOfDay(), now())])
            ->get(['id', 'started_at', 'duration_minutes']);

        $weeklyGoal = (int) ($user->profile?->weekly_workout_goal ?? 0);
        $calorieGoal = (int) ($user->profile?->daily_calorie_goal ?? 2000);
        $completed = $weekSessions->count();

        $calories = $this->calories($user, $weekStart);
        $averageCalories = $calories['average'];
        $previousAverage = $calories['previous_average'];
        $performance = $this->monthlyPerformanceChange($user);
        [$streak, $streakChange] = $this->streak($user, $today);

        $activities = $this->planning->between($user, $weekStart->toDateString(), $weekEnd->toDateString());
        $plannedWorkouts = $activities->where('type', ActivityType::Workout)->count();

        return [
            'today' => $today->toDateString(),
            'greeting_name' => explode(' ', trim($user->name))[0],
            'stats' => [
                'weekly_workouts' => ['completed' => $completed, 'goal' => $weeklyGoal, 'percent' => $this->percent($completed, $weeklyGoal)],
                'average_daily_calories' => [
                    'value' => $averageCalories,
                    'change_percent' => $previousAverage > 0 ? (int) round(($averageCalories - $previousAverage) / $previousAverage * 100) : null,
                ],
                'monthly_evolution' => ['metric' => 'performance', 'change_percent' => $performance],
                'streak' => ['days' => $streak, 'change_days' => $streakChange],
            ],
            'today_workout' => $this->todayWorkout($user, $today),
            'weekly_activity' => $this->weeklyActivity($activities, $weekStart),
            'week_summary' => [
                'percent' => $this->percent($completed, $plannedWorkouts),
                'workouts_completed' => $completed,
                'workouts_planned' => $plannedWorkouts,
                'training_minutes' => (int) $weekSessions->sum('duration_minutes'),
                'calories_consumed' => $calories['total'],
            ],
            'highlights' => [
                'streak_days' => $streak,
                'streak_change_days' => $streakChange,
                'performance_change_percent' => $performance,
                'average_daily_calories' => $averageCalories,
                'calories_on_target' => $averageCalories > 0 && abs($averageCalories - $calorieGoal) <= 0.1 * $calorieGoal,
            ],
        ];
    }

    /**
     * Percentual concluído, limitado a 0–100.
     *
     * @param int $done
     * @param int $total
     * @return int
     */
    private function percent(int $done, int $total): int
    {
        return $total > 0 ? (int) round($done / $total * 100) : 0;
    }

    /**
     * M12, M13 e total consumido na semana (D-13): uma consulta para a semana atual e a anterior.
     *
     * @return array{average: int, previous_average: int, total: int}
     */
    private function calories(User $user, CarbonImmutable $weekStart): array
    {
        $days = $user->meals()
            ->whereBetween('eaten_on', [$weekStart->subWeek()->toDateString(), $weekStart->addDays(6)->toDateString()])
            ->groupBy('eaten_on')
            ->selectRaw('eaten_on, sum(calories) as calories')
            ->toBase()
            ->get()
            ->partition(fn ($row) => substr((string) $row->eaten_on, 0, 10) >= $weekStart->toDateString());

        [$current, $previous] = $days;
        $average = fn (Collection $rows) => $rows->isEmpty() ? 0 : (int) round($rows->sum('calories') / $rows->count());

        return [
            'average' => $average($current),
            'previous_average' => $average($previous),
            'total' => (int) $current->sum('calories'),
        ];
    }

    /**
     * M15 com D-12 (desempenho): volume de carga (M24) do mês atual vs. mês anterior (D-90).
     */
    private function monthlyPerformanceChange(User $user): ?float
    {
        [$previous, $current] = array_column($this->evolution->monthlyPerformance($user, 2), 'volume_kg');

        return $previous > 0 ? round(($current - $previous) / $previous * 100, 1) : null;
    }

    /**
     * M16 e M17: dia ativo = sessão concluída ou refeição (RN-54).
     *
     * @return array{0: int, 1: int}
     */
    private function streak(User $user, CarbonImmutable $today): array
    {
        $mealDays = $user->meals()->where('eaten_on', '<=', $today->toDateString())->distinct()->pluck('eaten_on')
            ->map(fn ($day) => substr((string) $day, 0, 10));
        $sessionDays = $user->workoutSessions()->where('status', SessionStatus::Completed)
            ->where('started_at', '<=', now())->pluck('started_at')
            ->map(fn ($at) => $at->toDateString());

        $active = $mealDays->merge($sessionDays)->unique()->sort()->values();
        $isActive = $active->flip();

        $end = $isActive->has($today->toDateString()) ? $today : $today->subDay();
        $current = 0;
        while ($isActive->has($end->subDays($current)->toDateString())) {
            $current++;
        }

        // Maior sequência encerrada dentro do mês anterior.
        $previousMonthStart = $today->startOfMonth()->subMonthNoOverflow()->toDateString();
        $previousMonthEnd = $today->startOfMonth()->subDay()->toDateString();
        $best = 0;
        $run = 0;
        $last = null;
        foreach ($active as $day) {
            $run = $last !== null && CarbonImmutable::parse($last)->addDay()->toDateString() === $day ? $run + 1 : 1;
            $last = $day;
            $endsHere = ! $isActive->has(CarbonImmutable::parse($day)->addDay()->toDateString());
            if ($endsHere && $day >= $previousMonthStart && $day <= $previousMonthEnd) {
                $best = max($best, $run);
            }
        }

        return [$current, $current - $best];
    }

    /**
     * RN-36 (D-14): treino planejado para hoje; senão descanso ou nenhum.
     *
     * @return array<string, mixed>
     */
    private function todayWorkout(User $user, CarbonImmutable $today): array
    {
        $activities = $user->plannedActivities()
            ->where('date', $today->toDateString())
            ->whereIn('type', [ActivityType::Workout, ActivityType::Rest])
            ->with(['workout' => fn ($query) => $query->withCount('workoutExercises')])
            ->get();

        /** @var PlannedActivity|null $planned */
        $planned = $activities->first(fn (PlannedActivity $a) => $a->type === ActivityType::Workout && $a->workout);
        $workout = $planned?->workout;

        return [
            'status' => $workout ? 'workout' : ($activities->contains('type', ActivityType::Rest) ? 'rest' : 'none'),
            'training_plan' => $user->profile?->training_plan,
            'workout' => $workout ? [
                'id' => $workout->id,
                'letter' => $workout->letter,
                'name' => $workout->name,
                'description' => $workout->description,
                'level' => $workout->level,
                'estimated_minutes' => $workout->estimated_minutes,
                'exercises_count' => $workout->workout_exercises_count,
                'image_url' => $workout->image_url,
            ] : null,
            'active_session_id' => $this->sessions->active($user)?->id,
        ];
    }

    /**
     * M21: por dia seg–dom, concluídas / planejadas (RN-49); dia sem planejamento = 0.
     *
     * @param  Collection<int, PlannedActivity>  $activities
     * @return array<int, array{date: string, weekday: int, percent: int}>
     */
    private function weeklyActivity(Collection $activities, CarbonImmutable $weekStart): array
    {
        $byDay = $activities->groupBy(fn (PlannedActivity $a) => $a->date->toDateString());

        return collect(range(0, 6))->map(function (int $offset) use ($weekStart, $byDay) {
            $date = $weekStart->addDays($offset)->toDateString();
            $day = $byDay->get($date, collect());

            return [
                'date' => $date,
                'weekday' => $offset + 1,
                'percent' => $this->percent($day->where('completed', true)->count(), $day->count()),
            ];
        })->all();
    }
}
