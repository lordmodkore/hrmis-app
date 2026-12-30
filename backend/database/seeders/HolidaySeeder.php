<?php

namespace Database\Seeders;

use App\Models\Holiday;
use Illuminate\Database\Seeder;

class HolidaySeeder extends Seeder
{
    public function run(): void
    {
        $holidays = [
            // Regular holidays
            ['name' => "New Year's Day", 'date' => '2025-01-01', 'type' => 'regular', 'is_recurring' => true],
            ['name' => 'Araw ng Kagitingan', 'date' => '2025-04-09', 'type' => 'regular', 'is_recurring' => true],
            ['name' => 'Maundy Thursday', 'date' => '2025-04-17', 'type' => 'regular', 'is_recurring' => false],
            ['name' => 'Good Friday', 'date' => '2025-04-18', 'type' => 'regular', 'is_recurring' => false],
            ['name' => 'Labor Day', 'date' => '2025-05-01', 'type' => 'regular', 'is_recurring' => true],
            ['name' => 'Independence Day', 'date' => '2025-06-12', 'type' => 'regular', 'is_recurring' => true],
            ['name' => 'National Heroes Day', 'date' => '2025-08-25', 'type' => 'regular', 'is_recurring' => false],
            ['name' => 'Bonifacio Day', 'date' => '2025-11-30', 'type' => 'regular', 'is_recurring' => true],
            ['name' => 'Christmas Day', 'date' => '2025-12-25', 'type' => 'regular', 'is_recurring' => true],
            ['name' => 'Rizal Day', 'date' => '2025-12-30', 'type' => 'regular', 'is_recurring' => true],

            // Special non-working holidays
            ['name' => 'EDSA People Power Revolution Anniversary', 'date' => '2025-02-25', 'type' => 'special_non_working', 'is_recurring' => true],
            ['name' => 'Black Saturday', 'date' => '2025-04-19', 'type' => 'special_non_working', 'is_recurring' => false],
            ['name' => 'Ninoy Aquino Day', 'date' => '2025-08-21', 'type' => 'special_non_working', 'is_recurring' => true],
            ['name' => "All Saints' Day", 'date' => '2025-11-01', 'type' => 'special_non_working', 'is_recurring' => true],
            ['name' => 'Immaculate Conception', 'date' => '2025-12-08', 'type' => 'special_non_working', 'is_recurring' => true],
            ['name' => "Last Day of the Year", 'date' => '2025-12-31', 'type' => 'special_non_working', 'is_recurring' => true],
        ];

        foreach ($holidays as $holiday) {
            Holiday::firstOrCreate(
                ['date' => $holiday['date'], 'name' => $holiday['name']],
                $holiday
            );
        }
    }
}
