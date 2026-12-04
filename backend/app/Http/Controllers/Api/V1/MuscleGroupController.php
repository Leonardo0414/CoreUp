<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Resources\MuscleGroupResource;
use App\Models\MuscleGroup;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class MuscleGroupController extends Controller
{
    public function index(): AnonymousResourceCollection
    {
        return MuscleGroupResource::collection(MuscleGroup::query()->orderBy('name')->get());
    }
}
