<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PerformanceReview extends Model
{
    use HasFactory;

    protected $fillable = [
        'review_cycle_id',
        'employee_id',
        'reviewer_id',
        'rating',
        'strengths',
        'improvements',
        'goals',
        'comments',
        'status',
        'submitted_at',
    ];

    protected function casts(): array
    {
        return [
            'rating' => 'decimal:1',
            'submitted_at' => 'datetime',
        ];
    }

    // ── Relationships ──

    public function reviewCycle()
    {
        return $this->belongsTo(ReviewCycle::class);
    }

    public function employee()
    {
        return $this->belongsTo(Employee::class);
    }

    public function reviewer()
    {
        return $this->belongsTo(User::class, 'reviewer_id');
    }

    // ── Scopes ──

    public function scopeByStatus($query, string $status)
    {
        return $query->where('status', $status);
    }

    public function scopeComplete($query)
    {
        return $query->where('status', 'complete');
    }
}
