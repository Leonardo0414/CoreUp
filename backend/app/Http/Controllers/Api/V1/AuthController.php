<?php

namespace App\Http\Controllers\Api\V1;

use App\Enums\GoalType;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\ForgotPasswordRequest;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Http\Requests\Auth\ResetPasswordRequest;
use App\Http\Resources\UserResource;
use App\Models\User;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Password;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    /**
     * Cadastra o usuário e inicia a sessão (POST /auth/register).
     *
     * @param  RegisterRequest  $request
     * @return JsonResponse
     */
    public function register(RegisterRequest $request): JsonResponse
    {
        $user = DB::transaction(function () use ($request) {
            $user = User::create($request->safe()->only(['name', 'email', 'password']));
            $goal = $request->enum('goal', GoalType::class);

            $user->profile()->create();
            $user->goals()->create([
                'title' => $goal->label(),
                'type' => $goal,
                'is_primary' => true,
                'is_continuous' => true,
            ]);

            return $user;
        });

        event(new Registered($user));
        Auth::login($user);
        $request->session()->regenerate();

        return UserResource::make($user->load('profile'))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    /**
     * Autentica o usuário pela sessão (POST /auth/login).
     *
     * @param  LoginRequest  $request
     * @return UserResource
     */
    public function login(LoginRequest $request): UserResource
    {
        if (! Auth::attempt($request->only('email', 'password'), $request->boolean('remember'))) {
            throw ValidationException::withMessages([
                'email' => 'E-mail ou senha inválidos.',
            ]);
        }

        $request->session()->regenerate();

        return UserResource::make($request->user()->load('profile'));
    }

    /**
     * Encerra a sessão do usuário (POST /auth/logout).
     *
     * @param  Request  $request
     * @return Response
     */
    public function logout(Request $request): Response
    {
        Auth::guard('web')->logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->noContent();
    }

    /**
     * Retorna o usuário logado (GET /auth/me).
     *
     * @param  Request  $request
     * @return UserResource
     */
    public function me(Request $request): UserResource
    {
        return UserResource::make($request->user()->load('profile'));
    }

    /**
     * Envia o link de redefinição de senha (POST /auth/forgot-password).
     *
     * @param  ForgotPasswordRequest  $request
     * @return JsonResponse
     */
    public function forgotPassword(ForgotPasswordRequest $request): JsonResponse
    {
        Password::sendResetLink($request->only('email'));

        return response()->json([
            'message' => 'Se o e-mail estiver cadastrado, você receberá um link.',
        ]);
    }

    /**
     * Redefine a senha com o token recebido (POST /auth/reset-password).
     *
     * @param  ResetPasswordRequest  $request
     * @return JsonResponse
     */
    public function resetPassword(ResetPasswordRequest $request): JsonResponse
    {
        $status = Password::reset(
            $request->only('email', 'password', 'password_confirmation', 'token'),
            function (User $user, string $password) {
                $user->forceFill([
                    'password' => $password,
                    'remember_token' => Str::random(60),
                ])->save();

                DB::table(config('session.table'))->where('user_id', $user->id)->delete();

                event(new PasswordReset($user));
            },
        );

        if ($status !== Password::PASSWORD_RESET) {
            throw ValidationException::withMessages([
                'email' => 'Este link de redefinição é inválido ou expirou.',
            ]);
        }

        return response()->json(['message' => 'Senha redefinida.']);
    }
}
