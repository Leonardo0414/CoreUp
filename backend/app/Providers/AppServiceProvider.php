<?php

namespace App\Providers;

use App\Models\User;
use Illuminate\Auth\Notifications\ResetPassword;
use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;
use Illuminate\Validation\Rules\Password;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        Model::preventLazyLoading(! app()->isProduction());

        Gate::define('access-admin', fn (User $user) => $user->role === 'admin');

        // Isolamento (RN-57): recursos do usuário são resolvidos pela relação; de outro usuário → 404.
        Route::bind('workout', fn (string $value) => request()->user()->workouts()->findOrFail($value));
        Route::bind('session', fn (string $value) => request()->user()->workoutSessions()->findOrFail($value));
        Route::bind('sessionExercise', fn (string $value, $route) => $route->parameter('session')
            ->workoutSessionExercises()->findOrFail($value));

        Route::bind('meal', fn (string $value) => request()->user()->meals()->findOrFail($value));
        Route::bind('measurement', fn (string $value) => request()->user()->bodyMeasurements()->findOrFail($value));
        Route::bind('activity', fn (string $value) => request()->user()->plannedActivities()->findOrFail($value));
        Route::bind('goal', fn (string $value) => request()->user()->goals()->findOrFail($value));

        Password::defaults(fn () => Password::min(8)->letters()->numbers());

        RateLimiter::for('api', function (Request $request) {
            return Limit::perMinute(60)
                ->by($request->user()?->id ?: $request->ip())
                ->response(fn () => response()->json([
                    'message' => 'Muitas tentativas. Tente novamente em instantes.',
                ], 429));
        });

        RateLimiter::for('password-reset', function (Request $request) {
            $email = mb_strtolower(trim((string) $request->input('email')));

            return Limit::perMinute(5)
                ->by('password-reset|'.$email.'|'.$request->ip())
                ->response(fn () => response()->json([
                    'message' => 'Muitas tentativas. Tente novamente em instantes.',
                ], 429));
        });

        RateLimiter::for('login', function (Request $request) {
            $email = mb_strtolower(trim((string) $request->input('email')));

            return Limit::perMinute(5)
                ->by($email.'|'.$request->ip())
                ->response(fn () => response()->json([
                    'message' => 'Muitas tentativas. Tente novamente em instantes.',
                ], 429));
        });

        ResetPassword::createUrlUsing(function (User $user, string $token) {
            return config('app.frontend_url').'/redefinir-senha?'.http_build_query([
                'token' => $token,
                'email' => $user->getEmailForPasswordReset(),
            ]);
        });
    }
}
