<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\PerformanceReview;
use App\Models\ReviewCycle;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PerformanceController extends Controller
{
    /**
     * List review cycles.
     */
    public function cycles(): JsonResponse
    {
        return response()->json(
            ReviewCycle::withCount('reviews')->orderByDesc('start_date')->get()
        );
    }

    /**
     * List performance reviews, optionally filtered by cycle.
     */
    public function index(Request $request): JsonResponse
    {
        $query = PerformanceReview::with([
            'employee:id,first_name,last_name,employee_no,department_id',
            'employee.department:id,name',
            'reviewer:id,name',
            'reviewCycle:id,name',
        ]);

        if ($request->filled('review_cycle_id')) {
            $query->where('review_cycle_id', $request->review_cycle_id);
        }
        if ($request->filled('status')) {
            $query->byStatus($request->status);
        }
        if ($request->filled('department_id')) {
            $query->whereHas('employee', fn ($q) => $q->where('department_id', $request->department_id));
        }

        $reviews = $query->orderByDesc('created_at')->paginate($request->per_page ?? 25);

        return response()->json($reviews);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'review_cycle_id' => 'required|exists:review_cycles,id',
            'employee_id' => 'required|exists:employees,id',
            'reviewer_id' => 'required|exists:users,id',
            'rating' => 'nullable|numeric|min:0|max:5',
            'strengths' => 'nullable|string',
            'improvements' => 'nullable|string',
            'goals' => 'nullable|string',
            'comments' => 'nullable|string',
            'status' => 'nullable|in:not_started,in_progress,pending_approval,complete',
        ]);

        $review = PerformanceReview::create($validated);

        AuditLog::log('create', 'performance', "Created performance review for employee #{$validated['employee_id']}");

        return response()->json($review->load('employee', 'reviewer', 'reviewCycle'), 201);
    }

    public function update(Request $request, PerformanceReview $review): JsonResponse
    {
        $validated = $request->validate([
            'rating' => 'nullable|numeric|min:0|max:5',
            'strengths' => 'nullable|string',
            'improvements' => 'nullable|string',
            'goals' => 'nullable|string',
            'comments' => 'nullable|string',
            'status' => 'nullable|in:not_started,in_progress,pending_approval,complete',
        ]);

        if (isset($validated['status']) && $validated['status'] === 'complete') {
            $validated['submitted_at'] = now();
        }

        $review->update($validated);

        AuditLog::log('update', 'performance', "Updated performance review #{$review->id}");

        return response()->json($review->fresh()->load('employee', 'reviewer', 'reviewCycle'));
    }
}
