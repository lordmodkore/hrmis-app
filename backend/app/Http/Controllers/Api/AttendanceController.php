<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Attendance;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AttendanceController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Attendance::with('employee:id,first_name,last_name,employee_no,department_id');

        if ($request->filled('date')) {
            $query->forDate($request->date);
        }
        if ($request->filled('status')) {
            $query->byStatus($request->status);
        }
        if ($request->filled('employee_id')) {
            $query->where('employee_id', $request->employee_id);
        }

        $attendance = $query->orderByDesc('date')->paginate($request->per_page ?? 50);

        return response()->json($attendance);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'employee_id' => 'required|exists:employees,id',
            'date' => 'required|date',
            'time_in' => 'nullable|date_format:H:i',
            'time_out' => 'nullable|date_format:H:i',
            'status' => 'required|in:present,late,absent,on_leave,half_day,holiday',
            'hours_worked' => 'nullable|numeric|min:0',
            'overtime_hours' => 'nullable|numeric|min:0',
            'undertime_hours' => 'nullable|numeric|min:0',
            'is_night_diff' => 'nullable|boolean',
            'source' => 'nullable|in:biometric,manual,system',
            'remarks' => 'nullable|string',
        ]);

        $attendance = Attendance::create($validated);

        AuditLog::log('create', 'attendance', "Logged attendance for employee #{$request->employee_id}");

        return response()->json($attendance, 201);
    }

    public function update(Request $request, Attendance $attendance): JsonResponse
    {
        $validated = $request->validate([
            'time_in' => 'nullable|date_format:H:i',
            'time_out' => 'nullable|date_format:H:i',
            'status' => 'sometimes|in:present,late,absent,on_leave,half_day,holiday',
            'hours_worked' => 'nullable|numeric|min:0',
            'overtime_hours' => 'nullable|numeric|min:0',
            'undertime_hours' => 'nullable|numeric|min:0',
            'is_night_diff' => 'nullable|boolean',
            'remarks' => 'nullable|string',
        ]);

        $attendance->update($validated);

        AuditLog::log('update', 'attendance', "Updated attendance record #{$attendance->id}");

        return response()->json($attendance);
    }

    /**
     * Summary counts for a specific date.
     */
    public function summary(Request $request): JsonResponse
    {
        $date = $request->date ?? now()->toDateString();

        $counts = Attendance::forDate($date)
            ->selectRaw("
                COUNT(CASE WHEN status = 'present' THEN 1 END) as present,
                COUNT(CASE WHEN status = 'late' THEN 1 END) as late,
                COUNT(CASE WHEN status = 'absent' THEN 1 END) as absent,
                COUNT(CASE WHEN status = 'on_leave' THEN 1 END) as on_leave,
                COUNT(*) as total
            ")
            ->first();

        return response()->json([
            'date' => $date,
            'summary' => $counts,
        ]);
    }
}
