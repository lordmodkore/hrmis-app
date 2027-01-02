<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Employee;
use App\Models\LeaveRequest;
use App\Services\DashboardSummary;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    private const PENDING_LEAVE_LIMIT = 8;

    public function __construct(
        private DashboardSummary $summary,
    ) {}

    public function index(): JsonResponse
    {
        $today = Carbon::today();

        // Headcount stats
        $totalEmployees = Employee::count();
        $activeEmployees = Employee::active()->count();
        $newHiresThisMonth = Employee::whereMonth('date_hired', $today->month)
            ->whereYear('date_hired', $today->year)->count();

        // Attendance today, for everyone still employed.
        // A range, because SQLite stores the date with a time.
        $rosterStatuses = ['active', 'on_leave'];
        $wholeDay = [$today->toDateString(), $today->copy()->endOfDay()->toDateTimeString()];
        $attendanceCounts = Attendance::whereBetween('date', $wholeDay)
            ->whereHas('employee', fn ($q) => $q->whereIn('status', $rosterStatuses))
            ->selectRaw('status, count(*) as count')
            ->groupBy('status')
            ->pluck('count', 'status')
            ->all();

        // Staff on long leave may have no record for the day
        $attendanceCounts['on_leave'] = ($attendanceCounts['on_leave'] ?? 0)
            + Employee::byStatus('on_leave')
                ->whereDoesntHave('attendances', fn ($q) => $q->whereBetween('date', $wholeDay))
                ->count();

        $attendance = $this->summary->attendanceBreakdown(
            Employee::whereIn('status', $rosterStatuses)->count(),
            $attendanceCounts,
        );

        // Pending leave requests
        $pendingLeaves = LeaveRequest::pending()->count();
        $pendingLeaveRequests = LeaveRequest::pending()
            ->with(['employee:id,first_name,middle_name,last_name,suffix', 'leaveType:id,name'])
            ->orderBy('start_date')
            ->orderBy('id')
            ->limit(self::PENDING_LEAVE_LIMIT)
            ->get()
            ->map(fn ($leave) => $this->summary->pendingLeaveRow(
                id: $leave->id,
                employee: $leave->employee?->full_name,
                leaveType: $leave->leaveType?->name,
                startDate: $leave->start_date->toDateString(),
                endDate: $leave->end_date->toDateString(),
                days: (float) $leave->days,
            ));

        // Department distribution
        $departmentDistribution = Employee::active()
            ->selectRaw('department_id, count(*) as count')
            ->groupBy('department_id')
            ->with('department:id,name')
            ->get()
            ->map(fn ($row) => [
                'department' => $row->department->name ?? 'Unknown',
                'count' => $row->count,
            ]);

        // Monthly headcount (last 6 months)
        $monthlyHeadcount = [];
        for ($i = 5; $i >= 0; $i--) {
            $month = $today->copy()->subMonthsNoOverflow($i);
            $count = Employee::where('date_hired', '<=', $month->endOfMonth())
                ->where(function ($q) use ($month) {
                    $q->whereNull('date_separated')
                      ->orWhere('date_separated', '>', $month->endOfMonth());
                })->count();
            $monthlyHeadcount[] = [
                'month' => $month->format('M Y'),
                'count' => $count,
            ];
        }

        return response()->json([
            'stats' => [
                'total_employees' => $totalEmployees,
                'active_employees' => $activeEmployees,
                'new_hires_this_month' => $newHiresThisMonth,
                'present_today' => $attendance['present'],
                'late_today' => $attendance['late'],
                'absent_today' => $attendance['absent'],
                'on_leave_today' => $attendance['on_leave'],
                'attendance_rate' => $attendance['rate'],
                'pending_leaves' => $pendingLeaves,
            ],
            'attendance_today' => [
                'present' => $attendance['present'],
                'late' => $attendance['late'],
                'on_leave' => $attendance['on_leave'],
                'absent' => $attendance['absent'],
            ],
            'pending_leave_requests' => $pendingLeaveRequests,
            'department_distribution' => $departmentDistribution,
            'monthly_headcount' => $monthlyHeadcount,
        ]);
    }
}
