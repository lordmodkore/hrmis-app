<?php

namespace Database\Seeders;

use App\Models\LeaveType;
use Illuminate\Database\Seeder;

class LeaveTypeSeeder extends Seeder
{
    public function run(): void
    {
        $types = [
            [
                'name' => 'Vacation Leave',
                'code' => 'VL',
                'default_days' => 15,
                'is_paid' => true,
                'is_convertible' => true,
                'requires_medical_cert' => false,
                'gender_restriction' => 'none',
            ],
            [
                'name' => 'Sick Leave',
                'code' => 'SL',
                'default_days' => 15,
                'is_paid' => true,
                'is_convertible' => true,
                'requires_medical_cert' => true,
                'gender_restriction' => 'none',
            ],
            [
                'name' => 'Service Incentive Leave',
                'code' => 'SIL',
                'default_days' => 5,
                'is_paid' => true,
                'is_convertible' => true,
                'requires_medical_cert' => false,
                'gender_restriction' => 'none',
            ],
            [
                'name' => 'Maternity Leave',
                'code' => 'ML',
                'default_days' => 105,
                'is_paid' => true,
                'is_convertible' => false,
                'requires_medical_cert' => true,
                'gender_restriction' => 'female',
            ],
            [
                'name' => 'Paternity Leave',
                'code' => 'PL',
                'default_days' => 7,
                'is_paid' => true,
                'is_convertible' => false,
                'requires_medical_cert' => true,
                'gender_restriction' => 'male',
            ],
            [
                'name' => 'Solo Parent Leave',
                'code' => 'SPL',
                'default_days' => 7,
                'is_paid' => true,
                'is_convertible' => false,
                'requires_medical_cert' => false,
                'gender_restriction' => 'none',
            ],
            [
                'name' => 'VAWC Leave',
                'code' => 'VAWC',
                'default_days' => 10,
                'is_paid' => true,
                'is_convertible' => false,
                'requires_medical_cert' => false,
                'gender_restriction' => 'female',
            ],
        ];

        foreach ($types as $type) {
            LeaveType::firstOrCreate(['code' => $type['code']], $type);
        }
    }
}
