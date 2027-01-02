<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\CompanySetting;
use App\Models\Employee;
use App\Models\PayrollPeriod;
use App\Models\PayrollRecord;
use App\Services\PhPayrollService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PayrollController extends Controller
{
    public function __construct(
        private PhPayrollService $payrollService,
    ) {}

    /**
     * List payroll periods.
     */
    public function periods(Request $request): JsonResponse
    {
        $periods = PayrollPeriod::orderByDesc('start_date')
            ->paginate($request->per_page ?? 12);

        return response()->json($periods);
    }

    /**
     * List payroll records for a period.
     */
    public function index(Request $request, PayrollPeriod $payrollPeriod): JsonResponse
    {
        $records = $payrollPeriod->records()
            ->with('employee:id,first_name,last_name,employee_no,department_id')
            ->paginate($request->per_page ?? 50);

        return response()->json($records);
    }

    /**
     * Create a new payroll period.
     */
    public function createPeriod(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'start_date' => 'required|date',
            'end_date' => 'required|date|after:start_date',
            'frequency' => 'required|in:monthly,semi_monthly,bi_weekly',
        ]);

        $period = PayrollPeriod::create($validated);

        AuditLog::log('create', 'payroll', "Created payroll period: {$period->label}");

        return response()->json($period, 201);
    }

    /**
     * Compute payroll for the current pay period, creating the period if needed.
     */
    public function run(Request $request): JsonResponse
    {
        $frequency = CompanySetting::getValue('pay_frequency', 'semi_monthly');

        // A new model does not pick up the column default, and compute() only accepts drafts.
        $period = PayrollPeriod::firstOrCreate(
            $this->payrollService->periodFor(now(), $frequency),
            ['frequency' => $frequency, 'status' => 'draft'],
        );

        return $this->compute($request, $period);
    }

    /**
     * Compute payroll for all active employees in a period.
     */
    public function compute(Request $request, PayrollPeriod $payrollPeriod): JsonResponse
    {
        if ($payrollPeriod->status !== 'draft') {
            return response()->json(['message' => 'Payroll period is already computed'], 422);
        }

        $employees = Employee::active()->get();
        $records = [];

        foreach ($employees as $employee) {
            $result = $this->payrollService->compute(
                monthlySalary: (float) $employee->basic_salary,
                frequency: $payrollPeriod->frequency,
            );

            $records[] = PayrollRecord::updateOrCreate(
                [
                    'payroll_period_id' => $payrollPeriod->id,
                    'employee_id' => $employee->id,
                ],
                $result,
            );
        }

        $payrollPeriod->update([
            'status' => 'computed',
            'computed_by' => $request->user()->id,
            'computed_at' => now(),
        ]);

        AuditLog::log('update', 'payroll', "Computed payroll for period: {$payrollPeriod->label} ({$employees->count()} employees)");

        return response()->json([
            'message' => 'Payroll computed',
            'records_count' => count($records),
            'period' => $payrollPeriod->fresh(),
        ]);
    }

    /**
     * Approve a computed payroll period.
     */
    public function approve(Request $request, PayrollPeriod $payrollPeriod): JsonResponse
    {
        if ($payrollPeriod->status !== 'computed') {
            return response()->json(['message' => 'Payroll must be computed before approval'], 422);
        }

        $payrollPeriod->update([
            'status' => 'approved',
            'approved_by' => $request->user()->id,
            'approved_at' => now(),
        ]);

        AuditLog::log('update', 'payroll', "Approved payroll period: {$payrollPeriod->label}");

        return response()->json($payrollPeriod);
    }

    /**
     * Summary totals for a payroll period.
     */
    public function summary(PayrollPeriod $payrollPeriod): JsonResponse
    {
        $totals = $payrollPeriod->records()
            ->selectRaw('
                SUM(gross_pay) as total_gross,
                SUM(sss_ee) as total_sss,
                SUM(philhealth_ee) as total_philhealth,
                SUM(pagibig_ee) as total_pagibig,
                SUM(withholding_tax) as total_tax,
                SUM(total_deductions) as total_deductions,
                SUM(net_pay) as total_net,
                COUNT(*) as employee_count
            ')
            ->first();

        return response()->json([
            'period' => $payrollPeriod,
            'totals' => $totals,
        ]);
    }
}
