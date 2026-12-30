<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\LeaveBalance;
use App\Models\LeaveRequest;
use App\Models\LeaveType;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class LeaveController extends Controller
{
    // ── Leave Types ──

    public function types(): JsonResponse
    {
        return response()->json(LeaveType::active()->get());
    }

    // ── Leave Balances ──

    public function balances(Request $request): JsonResponse
    {
        $year = $request->year ?? now()->year;
        $query = LeaveBalance::with('leaveType:id,name,code')
            ->where('year', $year);

        if ($request->filled('employee_id')) {
            $query->where('employee_id', $request->employee_id);
        }

        return response()->json($query->get());
    }

    // ── Leave Requests ──

    public function index(Request $request): JsonResponse
    {
        $query = LeaveRequest::with([
            'employee:id,first_name,last_name,employee_no,department_id',
            'leaveType:id,name,code',
            'approver:id,name',
        ]);

        if ($request->filled('status')) {
            $query->byStatus($request->status);
        }
        if ($request->filled('employee_id')) {
            $query->where('employee_id', $request->employee_id);
        }
        if ($request->filled('leave_type_id')) {
            $query->where('leave_type_id', $request->leave_type_id);
        }

        $requests = $query->orderByDesc('created_at')->paginate($request->per_page ?? 25);

        return response()->json($requests);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'employee_id' => 'required|exists:employees,id',
            'leave_type_id' => 'required|exists:leave_types,id',
            'start_date' => 'required|date',
            'end_date' => 'required|date|after_or_equal:start_date',
            'days' => 'required|numeric|min:0.5',
            'reason' => 'nullable|string',
        ]);

        // Check balance
        $balance = LeaveBalance::where('employee_id', $validated['employee_id'])
            ->where('leave_type_id', $validated['leave_type_id'])
            ->where('year', now()->year)
            ->first();

        if ($balance && $balance->remaining_days < $validated['days']) {
            return response()->json([
                'message' => 'Insufficient leave balance',
                'available' => $balance->remaining_days,
            ], 422);
        }

        $leave = LeaveRequest::create($validated);

        AuditLog::log('create', 'leave', "Filed leave request for employee #{$validated['employee_id']}");

        return response()->json($leave->load('employee', 'leaveType'), 201);
    }

    public function approve(Request $request, LeaveRequest $leaveRequest): JsonResponse
    {
        if ($leaveRequest->status !== 'pending') {
            return response()->json(['message' => 'Leave request is not pending'], 422);
        }

        $leaveRequest->update([
            'status' => 'approved',
            'approved_by' => $request->user()->id,
            'approved_at' => now(),
            'approver_remarks' => $request->remarks,
        ]);

        // Deduct from balance
        $balance = LeaveBalance::where('employee_id', $leaveRequest->employee_id)
            ->where('leave_type_id', $leaveRequest->leave_type_id)
            ->where('year', now()->year)
            ->first();

        if ($balance) {
            $balance->increment('used_days', $leaveRequest->days);
        }

        AuditLog::log('update', 'leave', "Approved leave request #{$leaveRequest->id}");

        return response()->json($leaveRequest->fresh()->load('employee', 'leaveType', 'approver'));
    }

    public function reject(Request $request, LeaveRequest $leaveRequest): JsonResponse
    {
        if ($leaveRequest->status !== 'pending') {
            return response()->json(['message' => 'Leave request is not pending'], 422);
        }

        $leaveRequest->update([
            'status' => 'rejected',
            'approved_by' => $request->user()->id,
            'approved_at' => now(),
            'approver_remarks' => $request->remarks,
        ]);

        AuditLog::log('update', 'leave', "Rejected leave request #{$leaveRequest->id}");

        return response()->json($leaveRequest->fresh()->load('employee', 'leaveType', 'approver'));
    }
}
