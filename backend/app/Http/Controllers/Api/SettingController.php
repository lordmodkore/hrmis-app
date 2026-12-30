<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\CompanySetting;
use App\Models\Holiday;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class SettingController extends Controller
{
    /**
     * Get all settings, grouped.
     */
    public function index(): JsonResponse
    {
        $settings = CompanySetting::all()
            ->groupBy('group')
            ->map(fn ($group) => $group->pluck('value', 'key'));

        return response()->json($settings);
    }

    /**
     * Update settings (batch).
     */
    public function update(Request $request): JsonResponse
    {
        $request->validate([
            'settings' => 'required|array',
            'settings.*.key' => 'required|string',
            'settings.*.value' => 'present',
            'settings.*.group' => 'nullable|string',
            'settings.*.type' => 'nullable|string',
        ]);

        foreach ($request->settings as $setting) {
            CompanySetting::setValue(
                $setting['key'],
                $setting['value'],
                $setting['group'] ?? 'general',
                $setting['type'] ?? 'string',
            );
        }

        AuditLog::log('update', 'settings', 'Updated company settings');

        return response()->json(['message' => 'Settings updated']);
    }

    // ── Holidays ──

    public function holidays(Request $request): JsonResponse
    {
        $year = $request->year ?? now()->year;

        $holidays = Holiday::forYear($year)->orderBy('date')->get();

        return response()->json($holidays);
    }

    public function storeHoliday(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255',
            'date' => 'required|date',
            'type' => 'required|in:regular,special_non_working,special_working',
            'is_recurring' => 'nullable|boolean',
        ]);

        $holiday = Holiday::create($validated);

        AuditLog::log('create', 'settings', "Created holiday: {$holiday->name}");

        return response()->json($holiday, 201);
    }

    public function destroyHoliday(Holiday $holiday): JsonResponse
    {
        AuditLog::log('delete', 'settings', "Deleted holiday: {$holiday->name}");

        $holiday->delete();

        return response()->json(['message' => 'Holiday deleted']);
    }
}
