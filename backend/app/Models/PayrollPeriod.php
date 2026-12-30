<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PayrollPeriod extends Model
{
    use HasFactory;

    protected $fillable = [
        'start_date',
        'end_date',
        'frequency',
        'status',
        'computed_by',
        'approved_by',
        'computed_at',
        'approved_at',
    ];

    protected function casts(): array
    {
        return [
            'start_date' => 'date',
            'end_date' => 'date',
            'computed_at' => 'datetime',
            'approved_at' => 'datetime',
        ];
    }

    // ── Relationships ──

    public function records()
    {
        return $this->hasMany(PayrollRecord::class);
    }

    public function computedByUser()
    {
        return $this->belongsTo(User::class, 'computed_by');
    }

    public function approvedByUser()
    {
        return $this->belongsTo(User::class, 'approved_by');
    }

    // ── Accessors ──

    public function getLabelAttribute(): string
    {
        return $this->start_date->format('M d') . ' – ' . $this->end_date->format('M d, Y');
    }

    // ── Scopes ──

    public function scopeByStatus($query, string $status)
    {
        return $query->where('status', $status);
    }
}
