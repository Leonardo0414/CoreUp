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
    public function show(Request $request): ProfileResource
    {
        return $this->resource($request->user());
    }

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

        DB::table(config('session.table', 'sessions'))
            ->where('user_id', $user->id)
            ->where('id', '!=', $request->session()->getId())
            ->delete();

        $request->session()->put('password_hash_web', $user->getAuthPassword());

        return response()->noContent();
    }

    public function updateSettings(UpdateSettingsRequest $request): ProfileResource
    {
        $user = $request->user();

        if ($request->validated() !== []) {
            $user->profile()->updateOrCreate([], $request->validated());
        }

        return $this->resource($user);
    }

    private function resource(User $user): ProfileResource
    {
        return ProfileResource::make($user->load(['profile', 'latestBodyMeasurement']));
    }
}
