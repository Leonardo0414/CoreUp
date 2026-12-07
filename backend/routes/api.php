<?php

use App\Http\Controllers\Api\V1\AuthController;
use App\Http\Controllers\Api\V1\BodyMeasurementController;
use App\Http\Controllers\Api\V1\DashboardController;
use App\Http\Controllers\Api\V1\EvolutionController;
use App\Http\Controllers\Api\V1\ExerciseController;
use App\Http\Controllers\Api\V1\GoalController;
use App\Http\Controllers\Api\V1\MealController;
use App\Http\Controllers\Api\V1\MuscleGroupController;
use App\Http\Controllers\Api\V1\NutritionSummaryController;
use App\Http\Controllers\Api\V1\PlannedActivityController;
use App\Http\Controllers\Api\V1\PlanningController;
use App\Http\Controllers\Api\V1\ProfileController;
use App\Http\Controllers\Api\V1\RoutineActivityController;
use App\Http\Controllers\Api\V1\SearchController;
use App\Http\Controllers\Api\V1\WorkoutController;
use App\Http\Controllers\Api\V1\WorkoutSessionController;
use App\Http\Controllers\Api\V1\WorkoutSessionExerciseController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->name('v1.')->group(function () {
    Route::prefix('auth')->name('auth.')->controller(AuthController::class)->group(function () {
        Route::post('register', 'register')->name('register');
        Route::post('login', 'login')->middleware('throttle:login')->name('login');
        Route::post('forgot-password', 'forgotPassword')->middleware('throttle:password-reset')->name('forgot-password');
        Route::post('reset-password', 'resetPassword')->middleware('throttle:password-reset')->name('reset-password');

        Route::middleware('auth:sanctum')->group(function () {
            Route::post('logout', 'logout')->name('logout');
            Route::get('me', 'me')->name('me');
        });
    });

    Route::middleware('auth:sanctum')->group(function () {
        Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');

        Route::get('admin/overview', function () {
            return response()->json([
                'data' => [
                    'users_count' => \App\Models\User::count(),
                    'exercises_count' => \App\Models\Exercise::count(),
                ],
            ]);
        })->middleware('can:access-admin')->name('admin.overview');

        Route::get('search', [SearchController::class, 'index'])->name('search');

        Route::apiResource('workouts', WorkoutController::class)->where(['workout' => '[0-9]+']);
        Route::apiResource('exercises', ExerciseController::class)->only(['index', 'show'])->where(['exercise' => '[0-9]+']);
        Route::get('muscle-groups', [MuscleGroupController::class, 'index'])->name('muscle-groups.index');

        Route::prefix('workout-sessions')->name('workout-sessions.')->group(function () {
            Route::controller(WorkoutSessionController::class)->group(function () {
                Route::get('/', 'index')->name('index');
                Route::get('active', 'active')->name('active');
                Route::post('/', 'store')->name('store');
                Route::get('{session}', 'show')->whereNumber('session')->name('show');
                Route::post('{session}/finish', 'finish')->whereNumber('session')->name('finish');
                Route::post('{session}/cancel', 'cancel')->whereNumber('session')->name('cancel');
            });

            Route::patch('{session}/exercises/{sessionExercise}', [WorkoutSessionExerciseController::class, 'update'])
                ->whereNumber(['session', 'sessionExercise'])
                ->name('exercises.update');
        });

        Route::get('nutrition/daily-summary', [NutritionSummaryController::class, 'dailySummary'])->name('nutrition.daily-summary');
        Route::apiResource('meals', MealController::class)->where(['meal' => '[0-9]+']);

        Route::prefix('evolution')->name('evolution.')->controller(EvolutionController::class)->group(function () {
            Route::get('overview', 'overview')->name('overview');
            Route::get('weight-chart', 'weightChart')->name('weight-chart');
            Route::get('workout-frequency', 'workoutFrequency')->name('workout-frequency');
            Route::get('monthly-performance', 'monthlyPerformance')->name('monthly-performance');
        });

        Route::apiResource('body-measurements', BodyMeasurementController::class)
            ->except(['show'])
            ->parameters(['body-measurements' => 'measurement'])
            ->where(['measurement' => '[0-9]+']);

        Route::apiResource('planned-activities', PlannedActivityController::class)
            ->except(['show'])
            ->parameters(['planned-activities' => 'activity'])
            ->where(['activity' => '[0-9]+']);
        Route::controller(PlannedActivityController::class)->prefix('planned-activities/{activity}/complete')
            ->name('planned-activities.')->whereNumber('activity')->group(function () {
                Route::post('/', 'complete')->name('complete');
                Route::delete('/', 'uncomplete')->name('uncomplete');
            });

        Route::prefix('planning')->name('planning.')->controller(PlanningController::class)->group(function () {
            Route::get('upcoming', 'upcoming')->name('upcoming');
            Route::get('week-summary', 'weekSummary')->name('week-summary');
            Route::post('plan-week', 'planWeek')->name('plan-week');
        });

        Route::controller(RoutineActivityController::class)->prefix('routine-activities')->name('routine-activities.')->group(function () {
            Route::get('/', 'index')->name('index');
            Route::put('/', 'update')->name('update');
        });

        Route::prefix('profile')->name('profile.')->controller(ProfileController::class)->group(function () {
            Route::get('/', 'show')->name('show');
            Route::patch('/', 'update')->name('update');
            Route::put('password', 'updatePassword')->name('password');
            Route::patch('settings', 'updateSettings')->name('settings');
        });

        Route::apiResource('goals', GoalController::class)->except(['show'])->where(['goal' => '[0-9]+']);
        Route::post('goals/{goal}/make-primary', [GoalController::class, 'makePrimary'])
            ->whereNumber('goal')->name('goals.make-primary');
    });
});
