<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Department;
use Illuminate\Http\JsonResponse;

class DepartmentController extends Controller
{
    public function index(): JsonResponse
    {
        $departments = Department::active()
            ->withCount('employees')
            ->with('head:id,name')
            ->orderBy('name')
            ->get();

        return response()->json($departments);
    }

    public function show(Department $department): JsonResponse
    {
        return response()->json(
            $department->load(['positions', 'head:id,name'])
                ->loadCount('employees')
        );
    }
}
