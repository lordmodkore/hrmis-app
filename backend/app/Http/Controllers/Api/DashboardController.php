<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Attendance;
use App\Models\Employee;
use App\Models\LeaveRequest;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function index(): JsonResponse
    {
        $today = Carbon::today();

        // Headcount stats
        $totalEmployees = Employee::count();
        $activeEmployees = Employee::active()->count();
        $newHiresThisMonth = Employee::whereMonth('date_hired', $today->month)
            ->whereYear('date_hired', $today->year)->count();

        // Attendance today
        $attendanceToday = Attendance::forDate($today->toDateString());
        $presentToday = (clone $attendanceToday)->where('status', 'present')->count();
        $lateToday = (clone $attendanceToday)->where('status', 'late')->count();
        $absentToday = $activeEmployees - $presentToday - $lateToday;

        // Pending leave requests
        $pendingLeaves = LeaveRequest::pending()->count();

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
            $month = $today->copy()->subMonths($i);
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
                'present_today' => $presentToday,
                'late_today' => $lateToday,
                'absent_today' => $absentToday,
                'pending_leaves' => $pendingLeaves,
            ],
            'department_distribution' => $departmentDistribution,
            'monthly_headcount' => $monthlyHeadcount,
        ]);
    }
}
