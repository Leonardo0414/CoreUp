<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\BodyMeasurement\ListBodyMeasurementsRequest;
use App\Http\Requests\BodyMeasurement\SaveBodyMeasurementRequest;
use App\Http\Resources\BodyMeasurementResource;
use App\Models\BodyMeasurement;
use App\Services\EvolutionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;

/**
 * {measurement} é resolvido pela relação do usuário logado (AppServiceProvider): de outro usuário → 404.
 */
class BodyMeasurementController extends Controller
{
    public function __construct(private EvolutionService $evolution) {}

    public function index(ListBodyMeasurementsRequest $request): AnonymousResourceCollection
    {
        $user = $request->user()->loadMissing('profile');

        return BodyMeasurementResource::collection($this->evolution->history(
            $user,
            $request->validated('sort') ?? '-measured_at',
            $request->validated('per_page') ?? 15,
        ));
    }

    /**
     * Data já existente substitui a avaliação do dia (RN-23) → 200; nova data → 201.
     */
    public function store(SaveBodyMeasurementRequest $request): JsonResponse
    {
        $measurement = DB::transaction(function () use ($request) {
            $this->updateHeight($request);

            return $request->user()->bodyMeasurements()->updateOrCreate(
                ['measured_at' => $request->validated('measured_at')],
                $this->measures($request),
            );
        });

        return $this->resource($request, $measurement)
            ->response()
            ->setStatusCode($measurement->wasRecentlyCreated ? Response::HTTP_CREATED : Response::HTTP_OK);
    }

    public function update(SaveBodyMeasurementRequest $request, BodyMeasurement $measurement): BodyMeasurementResource
    {
        DB::transaction(function () use ($request, $measurement) {
            $this->updateHeight($request);
            $measurement->update(['measured_at' => $request->validated('measured_at'), ...$this->measures($request)]);
        });

        return $this->resource($request, $measurement);
    }

    public function destroy(BodyMeasurement $measurement): Response
    {
        $measurement->delete();

        return response()->noContent();
    }

    /**
     * @return array<string, mixed>
     */
    private function measures(SaveBodyMeasurementRequest $request): array
    {
        return $request->safe()->only(['weight_kg', 'waist_cm', 'arm_cm', 'thigh_cm']) + [
            'waist_cm' => null, 'arm_cm' => null, 'thigh_cm' => null,
        ];
    }

    /**
     * Altura fica no perfil (RN-25, D-70).
     */
    private function updateHeight(SaveBodyMeasurementRequest $request): void
    {
        if ($request->filled('height_m')) {
            $request->user()->profile()->updateOrCreate([], ['height_m' => $request->validated('height_m')]);
        }
    }

    /**
     * Item isolado com a variação vs. avaliação anterior (mesma consulta do histórico).
     */
    private function resource(Request $request, BodyMeasurement $measurement): BodyMeasurementResource
    {
        $user = $request->user()->load('profile');

        return BodyMeasurementResource::make(
            $this->evolution->measurementsWithPrevious($user)->findOrFail($measurement->id),
        );
    }
}
