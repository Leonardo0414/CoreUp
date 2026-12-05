<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Profile\UpdatePasswordRequest;
use App\Http\Requests\Profile\UpdateProfileRequest;
use App\Http\Requests\Profile\UpdateSettingsRequest;
use App\Http\Resources\ProfileResource;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

class ProfileController extends Controller
{
    /**
     * Retorna o perfil do usuário (GET /profile).
     *
     * @param  Request  $request
     * @return ProfileResource
     */
    public function show(Request $request): ProfileResource
    {
        return $this->resource($request->user());
    }

    /**
     * Atualiza os dados do perfil (PATCH /profile).
     *
     * @param  UpdateProfileRequest  $request
     * @return ProfileResource
     */
    public function update(UpdateProfileRequest $request): ProfileResource
    {
        $user = $request->user();

        DB::transaction(function () use ($request, $user) {
            $user->update($request->safe()->only(['name', 'email']));
            $profile = $request->safe()->only(['birth_date', 'gender', 'location', 'height_m']);

            if ($profile !== []) {
                $user->profile()->updateOrCreate([], $profile);
            }
        });

        return $this->resource($user);
    }

    /**
     * RN-20: troca a senha e encerra as outras sessões (mantém a atual).
     */
    public function updatePassword(UpdatePasswordRequest $request): Response
    {
        $user = $request->user();
        $user->update(['password' => $request->validated('password')]);

        DB::table(config('session.table'))
            ->where('user_id', $user->id)
            ->where('id', '!=', $request->session()->getId())
            ->delete();

        $request->session()->put('password_hash_web', $user->getAuthPassword());

        return response()->noContent();
    }

    /**
     * Atualiza as preferências do perfil (PATCH /profile/settings).
     *
     * @param  UpdateSettingsRequest  $request
     * @return ProfileResource
     */
    public function updateSettings(UpdateSettingsRequest $request): ProfileResource
    {
        $user = $request->user();

        if ($request->validated() !== []) {
            $user->profile()->updateOrCreate([], $request->validated());
        }

        return $this->resource($user);
    }

    /**
     * Monta o resource do perfil com as relações necessárias.
     *
     * @param  User  $user
     * @return ProfileResource
     */
    private function resource(User $user): ProfileResource
    {
        return ProfileResource::make($user->load(['profile', 'latestBodyMeasurement']));
    }
}
