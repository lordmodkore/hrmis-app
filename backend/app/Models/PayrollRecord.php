<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PayrollRecord extends Model
{
    use HasFactory;

    protected $fillable = [
        'payroll_period_id',
        'employee_id',
        'basic_pay',
        'overtime_pay',
        'holiday_pay',
        'night_diff_pay',
        'allowances',
        'thirteenth_month',
        'de_minimis',
        'other_earnings',
        'gross_pay',
        'sss_ee',
        'sss_er',
        'sss_ec',
        'philhealth_ee',
        'philhealth_er',
        'pagibig_ee',
        'pagibig_er',
        'withholding_tax',
        'sss_loan',
        'pagibig_loan',
        'other_deductions',
        'total_deductions',
        'net_pay',
        'remarks',
    ];

    protected function casts(): array
    {
        return [
            'basic_pay' => 'decimal:2',
            'overtime_pay' => 'decimal:2',
            'holiday_pay' => 'decimal:2',
            'night_diff_pay' => 'decimal:2',
            'allowances' => 'decimal:2',
            'thirteenth_month' => 'decimal:2',
            'de_minimis' => 'decimal:2',
            'other_earnings' => 'decimal:2',
            'gross_pay' => 'decimal:2',
            'sss_ee' => 'decimal:2',
            'sss_er' => 'decimal:2',
            'sss_ec' => 'decimal:2',
            'philhealth_ee' => 'decimal:2',
            'philhealth_er' => 'decimal:2',
            'pagibig_ee' => 'decimal:2',
            'pagibig_er' => 'decimal:2',
            'withholding_tax' => 'decimal:2',
            'sss_loan' => 'decimal:2',
            'pagibig_loan' => 'decimal:2',
            'other_deductions' => 'decimal:2',
            'total_deductions' => 'decimal:2',
            'net_pay' => 'decimal:2',
        ];
    }

    // ── Relationships ──

    public function payrollPeriod()
    {
        return $this->belongsTo(PayrollPeriod::class);
    }

    public function employee()
    {
        return $this->belongsTo(Employee::class);
    }
}
