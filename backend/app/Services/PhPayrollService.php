<?php

namespace App\Services;

/**
 * Philippine payroll computation service.
 *
 * Handles SSS, PhilHealth, Pag-IBIG, and BIR withholding tax
 * based on 2024 contribution tables and TRAIN Law rates.
 */
class PhPayrollService
{
    // ─────────────────────────────────────────────────
    // SSS Contribution Table (2024)
    // ─────────────────────────────────────────────────
    // Each row: [range_min, range_max, monthly_salary_credit, ee_share, er_share, ec]
    private const SSS_TABLE = [
        [0,       4249.99,   4000,   180.00,   380.00,  10.00],
        [4250,    4749.99,   4500,   202.50,   427.50,  10.00],
        [4750,    5249.99,   5000,   225.00,   475.00,  10.00],
        [5250,    5749.99,   5500,   247.50,   522.50,  10.00],
        [5750,    6249.99,   6000,   270.00,   570.00,  10.00],
        [6250,    6749.99,   6500,   292.50,   617.50,  10.00],
        [6750,    7249.99,   7000,   315.00,   665.00,  10.00],
        [7250,    7749.99,   7500,   337.50,   712.50,  10.00],
        [7750,    8249.99,   8000,   360.00,   760.00,  10.00],
        [8250,    8749.99,   8500,   382.50,   807.50,  10.00],
        [8750,    9249.99,   9000,   405.00,   855.00,  10.00],
        [9250,    9749.99,   9500,   427.50,   902.50,  10.00],
        [9750,    10249.99,  10000,  450.00,   950.00,  10.00],
        [10250,   10749.99,  10500,  472.50,   997.50,  10.00],
        [10750,   11249.99,  11000,  495.00,   1045.00, 10.00],
        [11250,   11749.99,  11500,  517.50,   1092.50, 10.00],
        [11750,   12249.99,  12000,  540.00,   1140.00, 10.00],
        [12250,   12749.99,  12500,  562.50,   1187.50, 10.00],
        [12750,   13249.99,  13000,  585.00,   1235.00, 10.00],
        [13250,   13749.99,  13500,  607.50,   1282.50, 10.00],
        [13750,   14249.99,  14000,  630.00,   1330.00, 10.00],
        [14250,   14749.99,  14500,  652.50,   1377.50, 10.00],
        [14750,   15249.99,  15000,  675.00,   1425.00, 30.00],
        [15250,   15749.99,  15500,  697.50,   1472.50, 30.00],
        [15750,   16249.99,  16000,  720.00,   1520.00, 30.00],
        [16250,   16749.99,  16500,  742.50,   1567.50, 30.00],
        [16750,   17249.99,  17000,  765.00,   1615.00, 30.00],
        [17250,   17749.99,  17500,  787.50,   1662.50, 30.00],
        [17750,   18249.99,  18000,  810.00,   1710.00, 30.00],
        [18250,   18749.99,  18500,  832.50,   1757.50, 30.00],
        [18750,   19249.99,  19000,  855.00,   1805.00, 30.00],
        [19250,   19749.99,  19500,  877.50,   1852.50, 30.00],
        [19750,   20249.99,  20000,  900.00,   1900.00, 30.00],
        [20250,   20749.99,  20500,  922.50,   1947.50, 30.00],
        [20750,   21249.99,  21000,  945.00,   1995.00, 30.00],
        [21250,   21749.99,  21500,  967.50,   2042.50, 30.00],
        [21750,   22249.99,  22000,  990.00,   2090.00, 30.00],
        [22250,   22749.99,  22500,  1012.50,  2137.50, 30.00],
        [22750,   23249.99,  23000,  1035.00,  2185.00, 30.00],
        [23250,   23749.99,  23500,  1057.50,  2232.50, 30.00],
        [23750,   24249.99,  24000,  1080.00,  2280.00, 30.00],
        [24250,   24749.99,  24500,  1102.50,  2327.50, 30.00],
        [24750,   25249.99,  25000,  1125.00,  2375.00, 30.00],
        [25250,   25749.99,  25500,  1147.50,  2422.50, 30.00],
        [25750,   26249.99,  26000,  1170.00,  2470.00, 30.00],
        [26250,   26749.99,  26500,  1192.50,  2517.50, 30.00],
        [26750,   27249.99,  27000,  1215.00,  2565.00, 30.00],
        [27250,   27749.99,  27500,  1237.50,  2612.50, 30.00],
        [27750,   28249.99,  28000,  1260.00,  2660.00, 30.00],
        [28250,   28749.99,  28500,  1282.50,  2707.50, 30.00],
        [28750,   29249.99,  29000,  1305.00,  2755.00, 30.00],
        [29250,   29749.99,  29500,  1327.50,  2802.50, 30.00],
        [29750,   PHP_FLOAT_MAX, 30000, 1350.00, 2850.00, 30.00],
    ];

    // ─────────────────────────────────────────────────
    // BIR Withholding Tax Table (TRAIN Law, Monthly)
    // ─────────────────────────────────────────────────
    // [lower_bound, upper_bound, base_tax, rate_over_excess]
    private const BIR_TABLE_MONTHLY = [
        [0,       20833,    0,      0.00],
        [20833,   33332,    0,      0.15],
        [33333,   66666,    1875,   0.20],
        [66667,   166666,   8541.80, 0.25],
        [166667,  666666,   33541.80, 0.30],
        [666667,  PHP_FLOAT_MAX, 183541.80, 0.35],
    ];

    // ─────────────────────────────────────────────────
    // PhilHealth (2024): 5% of basic salary, split 50-50
    // Min contribution: ₱500/month, Max: ₱5,000/month
    // ─────────────────────────────────────────────────
    private const PHILHEALTH_RATE = 0.05;
    private const PHILHEALTH_MIN_MONTHLY = 500.00;
    private const PHILHEALTH_MAX_MONTHLY = 5000.00;

    // ─────────────────────────────────────────────────
    // Pag-IBIG (HDMF)
    // EE: 1% if ≤₱1,500; 2% if >₱1,500; max ₱200
    // ER: 2% of basic; max ₱200
    // ─────────────────────────────────────────────────
    private const PAGIBIG_MAX = 200.00;

    // ─────────────────────────────────────────────────
    // OT premiums (Labor Code)
    // ─────────────────────────────────────────────────
    public const OT_REGULAR = 1.25;
    public const OT_REST_DAY = 1.30;
    public const OT_REGULAR_HOLIDAY = 2.00;
    public const OT_REGULAR_HOLIDAY_OT = 2.60;
    public const OT_SPECIAL_HOLIDAY = 1.30;
    public const OT_SPECIAL_HOLIDAY_OT = 1.69;
    public const NIGHT_DIFF_PREMIUM = 0.10;

    /**
     * Compute full payroll for one employee for a period.
     *
     * @return array{
     *   basic_pay: float,
     *   overtime_pay: float,
     *   holiday_pay: float,
     *   night_diff_pay: float,
     *   allowances: float,
     *   thirteenth_month: float,
     *   de_minimis: float,
     *   other_earnings: float,
     *   gross_pay: float,
     *   sss_ee: float, sss_er: float, sss_ec: float,
     *   philhealth_ee: float, philhealth_er: float,
     *   pagibig_ee: float, pagibig_er: float,
     *   withholding_tax: float,
     *   total_deductions: float,
     *   net_pay: float
     * }
     */
    public function compute(
        float $monthlySalary,
        float $overtimePay = 0,
        float $holidayPay = 0,
        float $nightDiffPay = 0,
        float $allowances = 0,
        float $thirteenthMonth = 0,
        float $deMinimis = 0,
        float $otherEarnings = 0,
        float $sssLoan = 0,
        float $pagibigLoan = 0,
        float $otherDeductions = 0,
        string $frequency = 'semi_monthly',
    ): array {
        // Gross
        $grossPay = $monthlySalary + $overtimePay + $holidayPay + $nightDiffPay
            + $allowances + $thirteenthMonth + $deMinimis + $otherEarnings;

        // SSS (based on monthly salary credit)
        $sss = $this->computeSss($monthlySalary);

        // PhilHealth (based on monthly basic)
        $philhealth = $this->computePhilHealth($monthlySalary);

        // Pag-IBIG
        $pagibig = $this->computePagIbig($monthlySalary);

        // Taxable income = gross − SSS EE − PhilHealth EE − Pag-IBIG EE − non-taxable benefits
        $nonTaxable = $deMinimis + min($thirteenthMonth, 90000); // 13th month exempt up to ₱90k
        $taxableIncome = $grossPay - $sss['ee'] - $philhealth['ee'] - $pagibig['ee'] - $nonTaxable;
        $withholdingTax = $this->computeWithholdingTax($taxableIncome);

        // Adjust for pay frequency (contributions are monthly; split for semi-monthly)
        $divisor = match ($frequency) {
            'semi_monthly' => 2,
            'bi_weekly' => 2,
            default => 1,
        };

        $sssEe = round($sss['ee'] / $divisor, 2);
        $sssEr = round($sss['er'] / $divisor, 2);
        $sssEc = round($sss['ec'] / $divisor, 2);
        $philhealthEe = round($philhealth['ee'] / $divisor, 2);
        $philhealthEr = round($philhealth['er'] / $divisor, 2);
        $pagibigEe = round($pagibig['ee'] / $divisor, 2);
        $pagibigEr = round($pagibig['er'] / $divisor, 2);
        $tax = round($withholdingTax / $divisor, 2);

        $totalDeductions = $sssEe + $philhealthEe + $pagibigEe + $tax
            + $sssLoan + $pagibigLoan + $otherDeductions;

        $netPay = round($grossPay / $divisor - $totalDeductions, 2);

        return [
            'basic_pay' => round($monthlySalary / $divisor, 2),
            'overtime_pay' => round($overtimePay / $divisor, 2),
            'holiday_pay' => round($holidayPay / $divisor, 2),
            'night_diff_pay' => round($nightDiffPay / $divisor, 2),
            'allowances' => round($allowances / $divisor, 2),
            'thirteenth_month' => round($thirteenthMonth / $divisor, 2),
            'de_minimis' => round($deMinimis / $divisor, 2),
            'other_earnings' => round($otherEarnings / $divisor, 2),
            'gross_pay' => round($grossPay / $divisor, 2),
            'sss_ee' => $sssEe,
            'sss_er' => $sssEr,
            'sss_ec' => $sssEc,
            'philhealth_ee' => $philhealthEe,
            'philhealth_er' => $philhealthEr,
            'pagibig_ee' => $pagibigEe,
            'pagibig_er' => $pagibigEr,
            'withholding_tax' => $tax,
            'sss_loan' => $sssLoan,
            'pagibig_loan' => $pagibigLoan,
            'other_deductions' => $otherDeductions,
            'total_deductions' => round($totalDeductions, 2),
            'net_pay' => $netPay,
        ];
    }

    /**
     * SSS contribution lookup.
     *
     * @return array{ee: float, er: float, ec: float}
     */
    public function computeSss(float $monthlySalary): array
    {
        foreach (self::SSS_TABLE as $row) {
            if ($monthlySalary >= $row[0] && $monthlySalary <= $row[1]) {
                return [
                    'ee' => $row[3],
                    'er' => $row[4],
                    'ec' => $row[5],
                ];
            }
        }

        // Fallback to max bracket
        $last = end(self::SSS_TABLE);
        return ['ee' => $last[3], 'er' => $last[4], 'ec' => $last[5]];
    }

    /**
     * PhilHealth contribution: 5% split 50-50, with floor/ceiling.
     *
     * @return array{ee: float, er: float}
     */
    public function computePhilHealth(float $monthlySalary): array
    {
        $total = $monthlySalary * self::PHILHEALTH_RATE;
        $total = max(self::PHILHEALTH_MIN_MONTHLY, min($total, self::PHILHEALTH_MAX_MONTHLY));

        $share = round($total / 2, 2);
        return ['ee' => $share, 'er' => $share];
    }

    /**
     * Pag-IBIG (HDMF) contribution.
     *
     * @return array{ee: float, er: float}
     */
    public function computePagIbig(float $monthlySalary): array
    {
        $eeRate = $monthlySalary <= 1500 ? 0.01 : 0.02;
        $ee = min($monthlySalary * $eeRate, self::PAGIBIG_MAX);
        $er = min($monthlySalary * 0.02, self::PAGIBIG_MAX);

        return ['ee' => round($ee, 2), 'er' => round($er, 2)];
    }

    /**
     * BIR withholding tax (TRAIN Law, monthly basis).
     */
    public function computeWithholdingTax(float $monthlyTaxableIncome): float
    {
        if ($monthlyTaxableIncome <= 0) {
            return 0;
        }

        foreach (self::BIR_TABLE_MONTHLY as $bracket) {
            if ($monthlyTaxableIncome > $bracket[0] && $monthlyTaxableIncome <= $bracket[1]) {
                return round($bracket[2] + ($monthlyTaxableIncome - $bracket[0]) * $bracket[3], 2);
            }
        }

        // Above max bracket
        $last = end(self::BIR_TABLE_MONTHLY);
        return round($last[2] + ($monthlyTaxableIncome - $last[0]) * $last[3], 2);
    }

    /**
     * Compute daily rate from monthly salary (standard 261 working days / 12 months).
     */
    public function dailyRate(float $monthlySalary): float
    {
        return round($monthlySalary / 21.75, 2); // 261 / 12
    }

    /**
     * Compute hourly rate from daily rate (standard 8-hour day).
     */
    public function hourlyRate(float $dailyRate): float
    {
        return round($dailyRate / 8, 2);
    }

    /**
     * Compute overtime pay for given hours.
     */
    public function computeOvertimePay(float $hourlyRate, float $hours, float $premium = self::OT_REGULAR): float
    {
        return round($hourlyRate * $premium * $hours, 2);
    }

    /**
     * Compute night differential pay.
     */
    public function computeNightDiffPay(float $hourlyRate, float $hours): float
    {
        return round($hourlyRate * self::NIGHT_DIFF_PREMIUM * $hours, 2);
    }

    /**
     * Compute 13th month pay (basic salary earned in the year / 12).
     */
    public function computeThirteenthMonth(float $totalBasicEarned): float
    {
        return round($totalBasicEarned / 12, 2);
    }

    /**
     * Pay period covering a date: the whole month for monthly, otherwise the 1st–15th or 16th–month end.
     *
     * @return array{start_date: string, end_date: string}
     */
    public function periodFor(\DateTimeInterface $date, string $frequency): array
    {
        $isMonthly = $frequency === 'monthly';
        $isFirstHalf = (int) $date->format('j') <= 15;

        return [
            'start_date' => $date->format($isMonthly || $isFirstHalf ? 'Y-m-01' : 'Y-m-16'),
            'end_date' => $date->format(! $isMonthly && $isFirstHalf ? 'Y-m-15' : 'Y-m-t'),
        ];
    }
}
