<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Attendance extends Model
{
    use HasFactory;

    protected $fillable = [
        'employee_id',
        'date',
        'time_in',
        'time_out',
        'status',
        'hours_worked',
        'overtime_hours',
        'undertime_hours',
        'is_night_diff',
        'source',
        'remarks',
    ];

    protected function casts(): array
    {
        return [
            'date' => 'date',
            'hours_worked' => 'decimal:2',
            'overtime_hours' => 'decimal:2',
            'undertime_hours' => 'decimal:2',
            'is_night_diff' => 'boolean',
        ];
    }

    // ── Relationships ──

    public function employee()
    {
        return $this->belongsTo(Employee::class);
    }

    // ── Scopes ──

    public function scopeForDate($query, string $date)
    {
        return $query->where('date', $date);
    }

    public function scopeByStatus($query, string $status)
    {
        return $query->where('status', $status);
    }
}
