<?php
if (PHP_SAPI !== 'cli') { exit; }

use App\Services\PhPayrollService;

$service = new PhPayrollService();

// ── SSS ──

$sssCases = [
    [4249.99, 180.00, 380.00, 10.00],
    [4250, 202.50, 427.50, 10.00],
    [14749.99, 652.50, 1377.50, 10.00],
    [14750, 675.00, 1425.00, 30.00],
    [29749.99, 1327.50, 2802.50, 30.00],
    [29750, 1350.00, 2850.00, 30.00],
    [100000, 1350.00, 2850.00, 30.00],
];
foreach ($sssCases as [$salary, $ee, $er, $ec]) {
    test("computeSss for $salary", function () use ($service, $salary, $ee, $er, $ec): void {
        check_amounts(['ee' => $ee, 'er' => $er, 'ec' => $ec], $service->computeSss($salary));
    });
}

// ── PhilHealth ──

$philhealthCases = [
    [5000, 250.00],
    [10000, 250.00],
    [30000, 750.00],
    [100000, 2500.00],
    [200000, 2500.00],
];
foreach ($philhealthCases as [$salary, $share]) {
    test("computePhilHealth for $salary", function () use ($service, $salary, $share): void {
        check_amounts(['ee' => $share, 'er' => $share], $service->computePhilHealth($salary));
    });
}

// ── Pag-IBIG ──

$pagibigCases = [
    [1000, 10.00, 20.00],
    [1500, 15.00, 30.00],
    [1501, 30.02, 30.02],
    [10000, 200.00, 200.00],
    [50000, 200.00, 200.00],
];
foreach ($pagibigCases as [$salary, $ee, $er]) {
    test("computePagIbig for $salary", function () use ($service, $salary, $ee, $er): void {
        check_amounts(['ee' => $ee, 'er' => $er], $service->computePagIbig($salary));
    });
}

// ── Withholding tax ──

$taxCases = [
    [-5, 0.00],
    [0, 0.00],
    [20833, 0.00],
    [25000, 625.05],
    [33332, 1874.85],
    [40000, 3208.40],
    [100000, 16875.05],
    [200000, 43541.70],
    [1000000, 300208.35],
];
foreach ($taxCases as [$taxable, $tax]) {
    test("computeWithholdingTax for $taxable", function () use ($service, $taxable, $tax): void {
        check_amount($tax, $service->computeWithholdingTax($taxable));
    });
}

// ── Rates and premiums ──

test('dailyRate', function () use ($service): void {
    check_amount(1000.00, $service->dailyRate(21750));
    check_amount(1379.31, $service->dailyRate(30000));
});

test('hourlyRate', function () use ($service): void {
    check_amount(125.00, $service->hourlyRate(1000));
    check_amount(172.41, $service->hourlyRate(1379.31));
});

test('computeOvertimePay with the regular premium', function () use ($service): void {
    check_amount(312.50, $service->computeOvertimePay(125, 2));
});

test('computeOvertimePay on a regular holiday', function () use ($service): void {
    check_amount(650.00, $service->computeOvertimePay(125, 2, PhPayrollService::OT_REGULAR_HOLIDAY_OT));
});

test('computeNightDiffPay', function () use ($service): void {
    check_amount(100.00, $service->computeNightDiffPay(125, 8));
});

test('computeThirteenthMonth', function () use ($service): void {
    check_amount(30000.00, $service->computeThirteenthMonth(360000));
    check_amount(8333.33, $service->computeThirteenthMonth(100000));
});

// ── Pay period ──

$periodCases = [
    ['2026-04-01', 'semi_monthly', '2026-04-01', '2026-04-15'],
    ['2026-04-15', 'semi_monthly', '2026-04-01', '2026-04-15'],
    ['2026-04-16', 'semi_monthly', '2026-04-16', '2026-04-30'],
    ['2026-04-30', 'semi_monthly', '2026-04-16', '2026-04-30'],
    ['2024-02-20', 'semi_monthly', '2024-02-16', '2024-02-29'],
    ['2026-02-20', 'semi_monthly', '2026-02-16', '2026-02-28'],
    ['2026-12-31', 'semi_monthly', '2026-12-16', '2026-12-31'],
    ['2026-04-10', 'bi_weekly', '2026-04-01', '2026-04-15'],
    ['2026-04-01', 'monthly', '2026-04-01', '2026-04-30'],
    ['2024-02-20', 'monthly', '2024-02-01', '2024-02-29'],
    ['2026-12-31', 'monthly', '2026-12-01', '2026-12-31'],
];
foreach ($periodCases as [$date, $frequency, $start, $end]) {
    test("periodFor $date $frequency", function () use ($service, $date, $frequency, $start, $end): void {
        check_same(
            ['start_date' => $start, 'end_date' => $end],
            $service->periodFor(new DateTimeImmutable($date), $frequency),
        );
    });
}

// ── Full payslip ──

test('compute monthly', function () use ($service): void {
    check_amounts([
        'basic_pay' => 30000.00,
        'gross_pay' => 30000.00,
        'sss_ee' => 1350.00,
        'sss_er' => 2850.00,
        'sss_ec' => 30.00,
        'philhealth_ee' => 750.00,
        'philhealth_er' => 750.00,
        'pagibig_ee' => 200.00,
        'pagibig_er' => 200.00,
        'withholding_tax' => 1030.05,
        'total_deductions' => 3330.05,
        'net_pay' => 26669.95,
    ], $service->compute(30000, frequency: 'monthly'));
});

$halfMonth = [
    'basic_pay' => 10000.00,
    'gross_pay' => 10000.00,
    'sss_ee' => 450.00,
    'sss_er' => 950.00,
    'sss_ec' => 15.00,
    'philhealth_ee' => 250.00,
    'philhealth_er' => 250.00,
    'pagibig_ee' => 100.00,
    'pagibig_er' => 100.00,
    'withholding_tax' => 0.00,
    'total_deductions' => 800.00,
    'net_pay' => 9200.00,
];
foreach (['semi_monthly', 'bi_weekly'] as $frequency) {
    test("compute $frequency", function () use ($service, $halfMonth, $frequency): void {
        check_amounts($halfMonth, $service->compute(20000, frequency: $frequency));
    });
}

test('compute defaults to semi_monthly', function () use ($service, $halfMonth): void {
    check_amounts($halfMonth, $service->compute(20000));
});

test('compute splits the withholding tax for semi_monthly', function () use ($service): void {
    check_amounts([
        'withholding_tax' => 1349.20,
        'total_deductions' => 2624.20,
        'net_pay' => 17375.80,
    ], $service->compute(40000, frequency: 'semi_monthly'));
});

test('compute deducts loans in full each period', function () use ($service): void {
    check_amounts([
        'sss_loan' => 500.00,
        'pagibig_loan' => 300.00,
        'other_deductions' => 100.00,
        'total_deductions' => 1700.00,
        'net_pay' => 8300.00,
    ], $service->compute(20000, sssLoan: 500, pagibigLoan: 300, otherDeductions: 100));
});

test('compute splits every earning for semi_monthly', function () use ($service): void {
    check_amounts([
        'basic_pay' => 10000.00,
        'overtime_pay' => 500.00,
        'holiday_pay' => 200.00,
        'night_diff_pay' => 100.00,
        'allowances' => 300.00,
        'thirteenth_month' => 0.00,
        'de_minimis' => 150.00,
        'other_earnings' => 50.00,
        'gross_pay' => 11300.00,
        'total_deductions' => 800.00,
        'net_pay' => 10500.00,
    ], $service->compute(
        20000,
        overtimePay: 1000,
        holidayPay: 400,
        nightDiffPay: 200,
        allowances: 600,
        deMinimis: 300,
        otherEarnings: 100,
    ));
});

test('compute taxes earnings but not de minimis', function () use ($service): void {
    check_amounts([
        'gross_pay' => 37500.00,
        'withholding_tax' => 1855.05,
        'total_deductions' => 4155.05,
        'net_pay' => 33344.95,
    ], $service->compute(
        30000,
        overtimePay: 1000,
        holidayPay: 2000,
        nightDiffPay: 300,
        allowances: 1500,
        deMinimis: 2000,
        otherEarnings: 700,
        frequency: 'monthly',
    ));
});

test('compute exempts a 13th month of 90000', function () use ($service): void {
    check_amounts([
        'thirteenth_month' => 90000.00,
        'gross_pay' => 120000.00,
        'withholding_tax' => 1030.05,
        'net_pay' => 116669.95,
    ], $service->compute(30000, thirteenthMonth: 90000, frequency: 'monthly'));
});

test('compute taxes the 13th month above 90000', function () use ($service): void {
    check_amounts([
        'thirteenth_month' => 100000.00,
        'gross_pay' => 130000.00,
        'withholding_tax' => 2748.40,
        'total_deductions' => 5048.40,
        'net_pay' => 124951.60,
    ], $service->compute(30000, thirteenthMonth: 100000, frequency: 'monthly'));
});
