<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Holiday extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'date',
        'type',
        'is_recurring',
    ];

    protected function casts(): array
    {
        return [
            'date' => 'date',
            'is_recurring' => 'boolean',
        ];
    }

    // ── Scopes ──

    public function scopeRegular($query)
    {
        return $query->where('type', 'regular');
    }

    public function scopeSpecialNonWorking($query)
    {
        return $query->where('type', 'special_non_working');
    }

    public function scopeForYear($query, int $year)
    {
        return $query->whereYear('date', $year)
            ->orWhere('is_recurring', true);
    }
}
