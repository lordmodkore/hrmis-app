<?php

namespace Database\Seeders;

use App\Models\Department;
use App\Models\Position;
use Illuminate\Database\Seeder;

class DepartmentSeeder extends Seeder
{
    public function run(): void
    {
        $departments = [
            ['name' => 'Engineering', 'code' => 'ENG', 'positions' => [
                ['title' => 'Software Engineer', 'salary_grade_min' => 30000, 'salary_grade_max' => 80000],
                ['title' => 'Senior Software Engineer', 'salary_grade_min' => 60000, 'salary_grade_max' => 120000],
                ['title' => 'Engineering Manager', 'salary_grade_min' => 80000, 'salary_grade_max' => 150000],
                ['title' => 'QA Engineer', 'salary_grade_min' => 25000, 'salary_grade_max' => 60000],
            ]],
            ['name' => 'Human Resources', 'code' => 'HR', 'positions' => [
                ['title' => 'HR Officer', 'salary_grade_min' => 25000, 'salary_grade_max' => 50000],
                ['title' => 'HR Manager', 'salary_grade_min' => 50000, 'salary_grade_max' => 100000],
                ['title' => 'Recruiter', 'salary_grade_min' => 22000, 'salary_grade_max' => 45000],
            ]],
            ['name' => 'Finance', 'code' => 'FIN', 'positions' => [
                ['title' => 'Accountant', 'salary_grade_min' => 25000, 'salary_grade_max' => 60000],
                ['title' => 'Finance Manager', 'salary_grade_min' => 60000, 'salary_grade_max' => 120000],
                ['title' => 'Payroll Specialist', 'salary_grade_min' => 22000, 'salary_grade_max' => 45000],
            ]],
            ['name' => 'Marketing', 'code' => 'MKT', 'positions' => [
                ['title' => 'Marketing Specialist', 'salary_grade_min' => 22000, 'salary_grade_max' => 50000],
                ['title' => 'Marketing Manager', 'salary_grade_min' => 50000, 'salary_grade_max' => 100000],
                ['title' => 'Content Writer', 'salary_grade_min' => 20000, 'salary_grade_max' => 40000],
            ]],
            ['name' => 'Operations', 'code' => 'OPS', 'positions' => [
                ['title' => 'Operations Manager', 'salary_grade_min' => 50000, 'salary_grade_max' => 100000],
                ['title' => 'Admin Assistant', 'salary_grade_min' => 18000, 'salary_grade_max' => 30000],
                ['title' => 'Office Coordinator', 'salary_grade_min' => 20000, 'salary_grade_max' => 35000],
            ]],
            ['name' => 'Sales', 'code' => 'SLS', 'positions' => [
                ['title' => 'Sales Representative', 'salary_grade_min' => 20000, 'salary_grade_max' => 45000],
                ['title' => 'Sales Manager', 'salary_grade_min' => 50000, 'salary_grade_max' => 100000],
                ['title' => 'Account Executive', 'salary_grade_min' => 30000, 'salary_grade_max' => 70000],
            ]],
        ];

        foreach ($departments as $deptData) {
            $positions = $deptData['positions'];
            unset($deptData['positions']);

            $dept = Department::firstOrCreate(
                ['code' => $deptData['code']],
                $deptData
            );

            foreach ($positions as $pos) {
                Position::firstOrCreate(
                    ['title' => $pos['title'], 'department_id' => $dept->id],
                    $pos
                );
            }
        }
    }
}
