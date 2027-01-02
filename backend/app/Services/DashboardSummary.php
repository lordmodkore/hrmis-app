<?php

namespace App\Services;

/**
 * Shapes the figures shown on the dashboard.
 */
class DashboardSummary
{
    /**
     * Attendance split for one day. Staff without a record count as absent.
     *
     * @param array<string, int|string> $countsByStatus attendance records per status
     * @return array{present: int, late: int, on_leave: int, absent: int, total: int, rate: float}
     */
    public function attendanceBreakdown(int $activeCount, array $countsByStatus): array
    {
        // A half day is still a day at work
        $present = (int) ($countsByStatus['present'] ?? 0) + (int) ($countsByStatus['half_day'] ?? 0);
        $late = (int) ($countsByStatus['late'] ?? 0);
        $onLeave = (int) ($countsByStatus['on_leave'] ?? 0);
        $absent = max(0, $activeCount - $present - $late - $onLeave);
        $total = $present + $late + $onLeave + $absent;

        return [
            'present' => $present,
            'late' => $late,
            'on_leave' => $onLeave,
            'absent' => $absent,
            'total' => $total,
            'rate' => $total > 0 ? round(($present + $late) / $total * 100, 1) : 0.0,
        ];
    }

    /**
     * @return array{id: int, employee: string, leave_type: string, start_date: string, end_date: string, days: float}
     */
    public function pendingLeaveRow(
        int $id,
        ?string $employee,
        ?string $leaveType,
        string $startDate,
        string $endDate,
        float $days,
    ): array {
        return [
            'id' => $id,
            'employee' => $employee ?? 'Unknown',
            'leave_type' => $leaveType ?? 'Unknown',
            'start_date' => $startDate,
            'end_date' => $endDate,
            'days' => $days,
        ];
    }
}
