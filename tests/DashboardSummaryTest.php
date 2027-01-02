<?php
if (PHP_SAPI !== 'cli') { exit; }

use App\Services\DashboardSummary;

$summary = new DashboardSummary();

// ── Attendance breakdown ──

$breakdownCases = [
    'a normal mix' => [
        10,
        ['present' => 6, 'late' => 2, 'on_leave' => 1],
        ['present' => 6, 'late' => 2, 'on_leave' => 1, 'absent' => 1, 'total' => 10, 'rate' => 80.0],
    ],
    'zero employees' => [
        0,
        [],
        ['present' => 0, 'late' => 0, 'on_leave' => 0, 'absent' => 0, 'total' => 0, 'rate' => 0.0],
    ],
    'no records yet' => [
        4,
        [],
        ['present' => 0, 'late' => 0, 'on_leave' => 0, 'absent' => 4, 'total' => 4, 'rate' => 0.0],
    ],
    'more records than active staff' => [
        2,
        ['present' => 3, 'late' => 1],
        ['present' => 3, 'late' => 1, 'on_leave' => 0, 'absent' => 0, 'total' => 4, 'rate' => 100.0],
    ],
    'a rate that needs rounding' => [
        3,
        ['present' => 2],
        ['present' => 2, 'late' => 0, 'on_leave' => 0, 'absent' => 1, 'total' => 3, 'rate' => 66.7],
    ],
    'half days as present' => [
        4,
        ['present' => 2, 'half_day' => 1, 'absent' => 1],
        ['present' => 3, 'late' => 0, 'on_leave' => 0, 'absent' => 1, 'total' => 4, 'rate' => 75.0],
    ],
    'counts returned as strings' => [
        2,
        ['present' => '1', 'late' => '1'],
        ['present' => 1, 'late' => 1, 'on_leave' => 0, 'absent' => 0, 'total' => 2, 'rate' => 100.0],
    ],
];
foreach ($breakdownCases as $name => [$activeCount, $counts, $expected]) {
    test("attendanceBreakdown for $name", function () use ($summary, $activeCount, $counts, $expected): void {
        check_same($expected, $summary->attendanceBreakdown($activeCount, $counts), 'breakdown');
    });
}

// ── Pending leave ──

test('pendingLeaveRow shape', function () use ($summary): void {
    check_same([
        'id' => 7,
        'employee' => 'Ana M. Reyes',
        'leave_type' => 'Vacation Leave',
        'start_date' => '2025-03-03',
        'end_date' => '2025-03-05',
        'days' => 2.5,
    ], $summary->pendingLeaveRow(7, 'Ana M. Reyes', 'Vacation Leave', '2025-03-03', '2025-03-05', 2.5), 'row');
});

test('pendingLeaveRow without an employee or leave type', function () use ($summary): void {
    $row = $summary->pendingLeaveRow(7, null, null, '2025-03-03', '2025-03-03', 1);
    check_same('Unknown', $row['employee'], 'employee');
    check_same('Unknown', $row['leave_type'], 'leave_type');
    check_same(1.0, $row['days'], 'days');
});
