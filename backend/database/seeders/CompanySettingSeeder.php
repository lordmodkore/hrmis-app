<?php

namespace Database\Seeders;

use App\Models\CompanySetting;
use Illuminate\Database\Seeder;

class CompanySettingSeeder extends Seeder
{
    public function run(): void
    {
        $settings = [
            // Company info
            ['key' => 'company_name', 'value' => 'Acme Technologies Inc.', 'group' => 'general', 'type' => 'string'],
            ['key' => 'company_address', 'value' => '123 Ayala Avenue, Makati City, Metro Manila', 'group' => 'general', 'type' => 'string'],
            ['key' => 'company_tin', 'value' => '123-456-789-000', 'group' => 'general', 'type' => 'string'],
            ['key' => 'company_sss_no', 'value' => '34-1234567-8', 'group' => 'general', 'type' => 'string'],
            ['key' => 'company_philhealth_no', 'value' => '12-345678901-2', 'group' => 'general', 'type' => 'string'],
            ['key' => 'company_pagibig_no', 'value' => '1234-5678-9012', 'group' => 'general', 'type' => 'string'],

            // Payroll
            ['key' => 'pay_frequency', 'value' => 'semi_monthly', 'group' => 'payroll', 'type' => 'string'],
            ['key' => 'enable_overtime', 'value' => '1', 'group' => 'payroll', 'type' => 'boolean'],
            ['key' => 'de_minimis_limit', 'value' => '90000', 'group' => 'payroll', 'type' => 'integer'],
            ['key' => 'first_cutoff_day', 'value' => '15', 'group' => 'payroll', 'type' => 'integer'],
            ['key' => 'second_cutoff_day', 'value' => '30', 'group' => 'payroll', 'type' => 'integer'],

            // Attendance
            ['key' => 'enable_biometric', 'value' => '1', 'group' => 'attendance', 'type' => 'boolean'],
            ['key' => 'work_start_time', 'value' => '08:00', 'group' => 'attendance', 'type' => 'string'],
            ['key' => 'work_end_time', 'value' => '17:00', 'group' => 'attendance', 'type' => 'string'],
            ['key' => 'grace_period_minutes', 'value' => '15', 'group' => 'attendance', 'type' => 'integer'],
            ['key' => 'break_duration_minutes', 'value' => '60', 'group' => 'attendance', 'type' => 'integer'],

            // Notifications
            ['key' => 'notify_leave_approved', 'value' => '1', 'group' => 'notifications', 'type' => 'boolean'],
            ['key' => 'notify_payroll_released', 'value' => '1', 'group' => 'notifications', 'type' => 'boolean'],
        ];

        foreach ($settings as $setting) {
            CompanySetting::firstOrCreate(['key' => $setting['key']], $setting);
        }
    }
}
