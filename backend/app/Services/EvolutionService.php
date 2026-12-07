<?php

namespace App\Services;

use App\Enums\SessionStatus;
use App\Models\BodyMeasurement;
use App\Models\User;
use Carbon\Carbon;
use Carbon\CarbonImmutable;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Collection;

/**
 * Tela Evolução: M01, M03–M05, M22–M26.
 * Período "Nm" = de hoje − N meses até hoje (D-18); semanas seg–dom (D-73).
 */
class EvolutionService
{
    private const MEASURES = ['weight_kg', 'waist_cm', 'arm_cm', 'thigh_cm'];

    /**
     * @return array<string, mixed>
     */
    public function overview(User $user, string $period): array
    {
        $today = CarbonImmutable::today();
        $measurements = $this->measurementsIn($user, $period);
        $from = $this->periodStart($period) ?? $this->allStart($user);
        $height = $user->profile?->height_m;

        $current = null;
        $changes = null;

        if ($measurements->isNotEmpty()) {
            $current = ['height_m' => $height === null ? null : (float) $height];
            $changes = [];

            foreach (self::MEASURES as $field) {
                [$first, $last] = $this->firstAndLast($measurements, $field);
                $current[$field] = $last;
                $changes[$field] = $this->change($first, $last);
            }

            [$firstWeight, $lastWeight] = $this->firstAndLast($measurements, 'weight_kg');
            $current['bmi'] = BmiCalculator::calculate($lastWeight, $height);
            $changes['bmi'] = $this->change(
                BmiCalculator::calculate($firstWeight, $height),
                $current['bmi'],
            );
        }

        $volumes = $this->performanceVolumes($user, $period, $from);

        return [
            'period' => ['key' => $period, 'from' => $from->toDateString(), 'to' => $today->toDateString()],
            'current' => $current,
            'changes' => $changes,
            'average_weekly_workouts' => $this->averageWeeklyWorkouts($user, $from, $today),
            'performance_change_percent' => $this->percentChange($volumes->first() ?? 0, $volumes->last() ?? 0),
            'primary_goal_type' => $user->goals()->where('is_primary', true)->value('type'),
        ];
    }

    /**
     * @return array<int, array{date: string, weight_kg: float}>
     */
    public function weightChart(User $user, string $period): array
    {
        return $this->measurementsIn($user, $period)
            ->map(fn (BodyMeasurement $m) => ['date' => $m->measured_at->toDateString(), 'weight_kg' => (float) $m->weight_kg])
            ->values()
            ->all();
    }

    /**
     * M22: sessões concluídas por semana, a atual incluída (D-71).
     *
     * @return array<int, array{week_start: string, label_index: int, workouts: int}>
     */
    public function workoutFrequency(User $user, int $weeks): array
    {
        $currentWeek = CarbonImmutable::today()->startOfWeek(Carbon::MONDAY);
        $firstWeek = $currentWeek->subWeeks($weeks - 1);

        $counts = $user->workoutSessions()
            ->where('status', SessionStatus::Completed)
            ->where('started_at', '<=', now())
            ->where('started_at', '>=', $firstWeek)
            ->selectRaw("to_char(date_trunc('week', started_at), 'YYYY-MM-DD') as week_start, count(*) as total")
            ->groupBy('week_start')
            ->toBase()
            ->pluck('total', 'week_start');

        return collect(range(1, $weeks))->map(function (int $index) use ($firstWeek, $counts) {
            $weekStart = $firstWeek->addWeeks($index - 1)->toDateString();

            return ['week_start' => $weekStart, 'label_index' => $index, 'workouts' => (int) ($counts[$weekStart] ?? 0)];
        })->all();
    }

    /**
     * M24 e M25 por mês, últimos N meses (o atual incluído).
     *
     * @return array<int, array{month: string, workouts: int, volume_kg: int}>
     */
    public function monthlyPerformance(User $user, int $months): array
    {
        $firstMonth = CarbonImmutable::today()->startOfMonth()->subMonthsNoOverflow($months - 1);

        $rows = $user->workoutSessions()
            ->where('status', SessionStatus::Completed)
            ->where('started_at', '<=', now())
            ->where('started_at', '>=', $firstMonth)
            ->selectRaw("to_char(started_at, 'YYYY-MM') as month, count(*) as workouts, coalesce(sum(total_volume_kg), 0) as volume")
            ->groupBy('month')
            ->toBase()
            ->get()
            ->keyBy('month');

        return collect(range(0, $months - 1))->map(function (int $offset) use ($firstMonth, $rows) {
            $month = $firstMonth->addMonths($offset)->format('Y-m');

            return [
                'month' => $month,
                'workouts' => (int) ($rows[$month]->workouts ?? 0),
                'volume_kg' => (int) round((float) ($rows[$month]->volume ?? 0)),
            ];
        })->all();
    }

    /**
     * Histórico paginado com variação vs. avaliação anterior (M05) calculada no banco (LAG).
     */
    public function history(User $user, string $sort, int $perPage): LengthAwarePaginator
    {
        // Com altura única (D-49), ordenar por IMC = ordenar por peso.
        $column = ltrim($sort, '-') === 'bmi' ? 'weight_kg' : 'measured_at';

        return $this->measurementsWithPrevious($user)
            ->orderBy($column, str_starts_with($sort, '-') ? 'desc' : 'asc')
            ->orderByDesc('measured_at')
            ->paginate($perPage)
            ->withQueryString();
    }

    /**
     * Avaliações do usuário com o peso da anterior (M05, LAG) e a data da mais recente.
     */
    public function measurementsWithPrevious(User $user): Builder
    {
        $base = $user->bodyMeasurements()->getQuery()
            ->select('body_measurements.*')
            ->selectRaw('lag(weight_kg) over (order by measured_at) as previous_weight_kg')
            ->selectRaw('max(measured_at) over () as latest_measured_at');

        return BodyMeasurement::query()->fromSub($base, 'body_measurements');
    }

    /**
     * Início do período "Tudo" (D-89): a mais antiga entre a primeira avaliação e a primeira sessão concluída.
     */
    private function allStart(User $user): CarbonImmutable
    {
        $dates = array_filter([
            $user->bodyMeasurements()->min('measured_at'),
            $user->workoutSessions()->where('status', SessionStatus::Completed)->min('started_at'),
        ]);

        return $dates === [] ? CarbonImmutable::today() : CarbonImmutable::parse(min($dates))->startOfDay();
    }

    /**
     * Volumes mensais usados no M26 (ver 05 M26 e D-89).
     *
     * @return Collection<int, int>
     */
    private function performanceVolumes(User $user, string $period, CarbonImmutable $from): Collection
    {
        if ($period !== 'all') {
            return collect($this->monthlyPerformance($user, (int) $period))->pluck('volume_kg')->filter()->values();
        }

        $months = collect($this->monthlyPerformance($user, (int) $from->startOfMonth()->diffInMonths(CarbonImmutable::today()->startOfMonth()) + 1));
        $withVolume = $months->pluck('volume_kg')->filter()->values();

        // Só meses completos: sem o mês parcial inicial e sem o mês corrente.
        $complete = $months->slice($from->day === 1 ? 0 : 1, -1)->pluck('volume_kg')->filter()->values();

        return $complete->count() >= 2 ? $complete : $withVolume;
    }

    /**
     * Data inicial do período informado (null = todo o histórico).
     *
     * @param string $period
     * @return CarbonImmutable|null
     */
    private function periodStart(string $period): ?CarbonImmutable
    {
        return $period === 'all' ? null : CarbonImmutable::today()->subMonthsNoOverflow((int) $period);
    }

    /**
     * @return Collection<int, BodyMeasurement>
     */
    private function measurementsIn(User $user, string $period): Collection
    {
        return $user->bodyMeasurements()
            ->when($this->periodStart($period), fn ($query, $from) => $query->where('measured_at', '>=', $from->toDateString()))
            ->where('measured_at', '<=', CarbonImmutable::today()->toDateString())
            ->orderBy('measured_at')
            ->get();
    }

    /**
     * @param  Collection<int, BodyMeasurement>  $measurements
     * @return array{0: ?float, 1: ?float}
     */
    private function firstAndLast(Collection $measurements, string $field): array
    {
        $values = $measurements->pluck($field)->filter(fn ($value) => $value !== null)->values();

        return [
            $values->isEmpty() ? null : (float) $values->first(),
            $values->isEmpty() ? null : (float) $values->last(),
        ];
    }

    /**
     * M03 e M04.
     *
     * @return array{absolute: float, percent: ?float}|null
     */
    private function change(?float $first, ?float $last): ?array
    {
        if ($first === null || $last === null) {
            return null;
        }

        return ['absolute' => round($last - $first, 1), 'percent' => $this->percentChange($first, $last)];
    }

    /**
     * Variação percentual entre o primeiro e o último valor.
     *
     * @param float|int $first
     * @param float|int $last
     * @return float|null
     */
    private function percentChange(float|int $first, float|int $last): ?float
    {
        return $first == 0 ? null : round(($last - $first) / $first * 100, 1);
    }

    /**
     * M23: sessões concluídas no período / semanas do período.
     */
    private function averageWeeklyWorkouts(User $user, CarbonImmutable $from, CarbonImmutable $to): float
    {
        $count = $user->workoutSessions()
            ->where('status', SessionStatus::Completed)
            ->whereBetween('started_at', [$from->startOfDay(), min($to->endOfDay(), now())])
            ->count();

        $weeks = max(1, ($from->diffInDays($to) + 1) / 7);

        return round($count / $weeks, 1);
    }
}
