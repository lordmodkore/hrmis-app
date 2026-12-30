<?php
if (PHP_SAPI !== 'cli') { exit; }

use App\Models\Employee;
use App\Models\LeaveBalance;
use App\Models\PayrollPeriod;

// ── Employee ──

test('full name with middle initial and suffix', function (): void {
    $employee = new Employee([
        'first_name' => 'Juan',
        'middle_name' => 'Santos',
        'last_name' => 'Dela Cruz',
        'suffix' => 'Jr.',
    ]);
    check_same('Juan S. Dela Cruz Jr.', $employee->getFullNameAttribute());
});

test('full name without middle name or suffix', function (): void {
    $employee = new Employee(['first_name' => 'Juan', 'last_name' => 'Dela Cruz']);
    check_same('Juan Dela Cruz', $employee->getFullNameAttribute());
});

test('full name with a multibyte middle initial', function (): void {
    $employee = new Employee([
        'first_name' => 'Maria',
        'middle_name' => 'Ñunez',
        'last_name' => 'Reyes',
    ]);
    check_same('Maria Ñ. Reyes', $employee->getFullNameAttribute());
});

// ── LeaveBalance ──

test('remaining days include carried over days', function (): void {
    $balance = new LeaveBalance([
        'entitled_days' => '15.0',
        'carried_over' => '2.5',
        'used_days' => '4.0',
    ]);
    check_same(13.5, $balance->getRemainingDaysAttribute());
});

test('remaining days go below zero when overused', function (): void {
    $balance = new LeaveBalance([
        'entitled_days' => '5.0',
        'carried_over' => '0.0',
        'used_days' => '6.5',
    ]);
    check_same(-1.5, $balance->getRemainingDaysAttribute());
});

// ── PayrollPeriod ──

test('period label within one month', function (): void {
    $period = new PayrollPeriod([
        'start_date' => new DateTimeImmutable('2025-01-01'),
        'end_date' => new DateTimeImmutable('2025-01-15'),
    ]);
    check_same('Jan 01 – Jan 15, 2025', $period->getLabelAttribute());
});

test('period label across the year end', function (): void {
    $period = new PayrollPeriod([
        'start_date' => new DateTimeImmutable('2024-12-26'),
        'end_date' => new DateTimeImmutable('2025-01-10'),
    ]);
    check_same('Dec 26 – Jan 10, 2025', $period->getLabelAttribute());
});
