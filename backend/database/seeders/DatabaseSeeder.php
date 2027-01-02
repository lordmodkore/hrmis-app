<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            RolePermissionSeeder::class,
            DepartmentSeeder::class,
            LeaveTypeSeeder::class,
            HolidaySeeder::class,
            CompanySettingSeeder::class,
            EmployeeSeeder::class,
            DemoDataSeeder::class,
        ]);
    }
}
