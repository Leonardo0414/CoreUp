<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Services\DashboardService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    /**
     * Injeta o serviço do dashboard.
     *
     * @param  DashboardService  $service
     */
    public function __construct(private readonly DashboardService $service) {}

    /**
     * Retorna os dados da tela Início (GET /dashboard).
     *
     * @param  Request  $request
     * @return JsonResponse
     */
    public function index(Request $request): JsonResponse
    {
        return response()->json(['data' => $this->service->build($request->user())]);
    }
}
