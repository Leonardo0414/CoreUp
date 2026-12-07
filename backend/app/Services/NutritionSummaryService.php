<?php

namespace App\Services;

use App\Models\User;
use Carbon\CarbonImmutable;

/**
 * M06–M10: resumo nutricional do dia (tela Alimentação).
 */
class NutritionSummaryService
{
    private const KCAL_PER_GRAM = ['protein' => 4, 'carbs' => 4, 'fat' => 9];

    /**
     * @return array<string, mixed>
     */
    public function daily(User $user, CarbonImmutable $date): array
    {
        $goal = (int) ($user->profile?->daily_calorie_goal ?? 2000);
        $yesterday = $date->subDay();

        $totals = $user->meals()
            ->whereBetween('eaten_on', [$yesterday->toDateString(), $date->toDateString()])
            ->groupBy('eaten_on')
            ->selectRaw('eaten_on, sum(calories) as calories, sum(protein_g) as protein, sum(carbs_g) as carbs, sum(fat_g) as fat, count(*) as meals_count')
            ->toBase()
            ->get()
            ->keyBy(fn ($row) => substr((string) $row->eaten_on, 0, 10));

        $today = $totals->get($date->toDateString());
        $previous = $totals->get($yesterday->toDateString());

        $consumed = (int) ($today->calories ?? 0);
        $percent = $this->goalPercent($consumed, $goal);

        return [
            'date' => $date->toDateString(),
            'calories_consumed' => $consumed,
            'calorie_goal' => $goal,
            'goal_percent' => $percent,
            'goal_percent_change_pp' => $percent - $this->goalPercent((int) ($previous->calories ?? 0), $goal),
            'macros' => $this->macros([
                'protein' => (float) ($today->protein ?? 0),
                'carbs' => (float) ($today->carbs ?? 0),
                'fat' => (float) ($today->fat ?? 0),
            ]),
            'meals_count' => (int) ($today->meals_count ?? 0),
        ];
    }

    /**
     * Percentual consumido em relação à meta.
     *
     * @param int $consumed
     * @param int $goal
     * @return int
     */
    private function goalPercent(int $consumed, int $goal): int
    {
        return $goal > 0 ? (int) round($consumed / $goal * 100) : 0;
    }

    /**
     * M09 (gramas inteiros) e M10 (% por kcal, método do maior resto: soma 100, nunca negativo).
     *
     * @param  array<string, float>  $grams
     * @return array<string, array{grams: int, percent: int}>
     */
    private function macros(array $grams): array
    {
        $kcal = [];
        foreach ($grams as $key => $value) {
            $kcal[$key] = $value * self::KCAL_PER_GRAM[$key];
        }
        $totalKcal = array_sum($kcal);

        $percents = array_fill_keys(array_keys($grams), 0);

        if ($totalKcal > 0) {
            $remainders = [];
            foreach ($kcal as $key => $value) {
                $exact = $value / $totalKcal * 100;
                $percents[$key] = (int) floor($exact);
                $remainders[$key] = $exact - $percents[$key];
            }

            arsort($remainders);
            foreach (array_slice(array_keys($remainders), 0, 100 - array_sum($percents)) as $key) {
                $percents[$key]++;
            }
        }

        return array_map(
            fn (string $key) => ['grams' => (int) round($grams[$key]), 'percent' => $percents[$key]],
            array_combine(array_keys($grams), array_keys($grams)),
        );
    }
}
