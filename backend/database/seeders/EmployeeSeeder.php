<?php

namespace Database\Seeders;

use App\Models\Attendance;
use App\Models\Department;
use App\Models\Employee;
use App\Models\LeaveBalance;
use App\Models\LeaveRequest;
use App\Models\LeaveType;
use App\Models\Position;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class EmployeeSeeder extends Seeder
{
    public function run(): void
    {
        $departments = Department::with('positions')->get()->keyBy('code');

        $employees = [
            [
                'first_name' => 'Maria', 'middle_name' => 'Cristina', 'last_name' => 'Santos',
                'gender' => 'female', 'civil_status' => 'married', 'birth_date' => '1990-03-15',
                'dept' => 'HR', 'position_idx' => 1, // HR Manager
                'date_hired' => '2019-06-01', 'employment_status' => 'regular', 'status' => 'active',
                'basic_salary' => 75000, 'email' => 'maria.santos@acmetech.ph',
                'phone' => '0917-123-4567', 'city' => 'Makati', 'province' => 'Metro Manila',
                'sss_no' => '34-1234567-8', 'philhealth_no' => '12-345678901-2',
                'pagibig_no' => '1234-5678-9012', 'tin' => '123-456-789',
            ],
            [
                'first_name' => 'Juan', 'middle_name' => 'Pedro', 'last_name' => 'Dela Cruz',
                'gender' => 'male', 'civil_status' => 'married', 'birth_date' => '1988-07-22',
                'dept' => 'ENG', 'position_idx' => 2, // Engineering Manager
                'date_hired' => '2018-01-15', 'employment_status' => 'regular', 'status' => 'active',
                'basic_salary' => 95000, 'email' => 'juan.delacruz@acmetech.ph',
                'phone' => '0918-234-5678', 'city' => 'Taguig', 'province' => 'Metro Manila',
                'sss_no' => '34-2345678-9', 'philhealth_no' => '12-456789012-3',
                'pagibig_no' => '2345-6789-0123', 'tin' => '234-567-890',
            ],
            [
                'first_name' => 'Ana', 'middle_name' => 'Marie', 'last_name' => 'Reyes',
                'gender' => 'female', 'civil_status' => 'single', 'birth_date' => '1995-11-08',
                'dept' => 'ENG', 'position_idx' => 0, // Software Engineer
                'date_hired' => '2022-03-01', 'employment_status' => 'regular', 'status' => 'active',
                'basic_salary' => 55000, 'email' => 'ana.reyes@acmetech.ph',
                'phone' => '0919-345-6789', 'city' => 'Pasig', 'province' => 'Metro Manila',
                'sss_no' => '34-3456789-0', 'philhealth_no' => '12-567890123-4',
                'pagibig_no' => '3456-7890-1234', 'tin' => '345-678-901',
            ],
            [
                'first_name' => 'Jose', 'middle_name' => 'Miguel', 'last_name' => 'Garcia',
                'gender' => 'male', 'civil_status' => 'single', 'birth_date' => '1997-01-30',
                'dept' => 'ENG', 'position_idx' => 0, // Software Engineer
                'date_hired' => '2023-07-15', 'employment_status' => 'regular', 'status' => 'active',
                'basic_salary' => 45000, 'email' => 'jose.garcia@acmetech.ph',
                'phone' => '0920-456-7890', 'city' => 'Quezon City', 'province' => 'Metro Manila',
                'sss_no' => '34-4567890-1', 'philhealth_no' => '12-678901234-5',
                'pagibig_no' => '4567-8901-2345', 'tin' => '456-789-012',
            ],
            [
                'first_name' => 'Rica', 'middle_name' => 'Mae', 'last_name' => 'Bautista',
                'gender' => 'female', 'civil_status' => 'single', 'birth_date' => '1996-05-12',
                'dept' => 'MKT', 'position_idx' => 0, // Marketing Specialist
                'date_hired' => '2021-09-01', 'employment_status' => 'regular', 'status' => 'active',
                'basic_salary' => 38000, 'email' => 'rica.bautista@acmetech.ph',
                'phone' => '0921-567-8901', 'city' => 'Mandaluyong', 'province' => 'Metro Manila',
                'sss_no' => '34-5678901-2', 'philhealth_no' => '12-789012345-6',
                'pagibig_no' => '5678-9012-3456', 'tin' => '567-890-123',
            ],
            [
                'first_name' => 'Carlo', 'middle_name' => 'Antonio', 'last_name' => 'Mendoza',
                'gender' => 'male', 'civil_status' => 'married', 'birth_date' => '1985-09-25',
                'dept' => 'FIN', 'position_idx' => 1, // Finance Manager
                'date_hired' => '2017-04-01', 'employment_status' => 'regular', 'status' => 'active',
                'basic_salary' => 85000, 'email' => 'carlo.mendoza@acmetech.ph',
                'phone' => '0922-678-9012', 'city' => 'Makati', 'province' => 'Metro Manila',
                'sss_no' => '34-6789012-3', 'philhealth_no' => '12-890123456-7',
                'pagibig_no' => '6789-0123-4567', 'tin' => '678-901-234',
            ],
            [
                'first_name' => 'Patricia', 'middle_name' => 'Ann', 'last_name' => 'Villanueva',
                'gender' => 'female', 'civil_status' => 'married', 'birth_date' => '1992-12-03',
                'dept' => 'FIN', 'position_idx' => 0, // Accountant
                'date_hired' => '2020-02-01', 'employment_status' => 'regular', 'status' => 'on_leave',
                'basic_salary' => 42000, 'email' => 'patricia.villanueva@acmetech.ph',
                'phone' => '0923-789-0123', 'city' => 'Parañaque', 'province' => 'Metro Manila',
                'sss_no' => '34-7890123-4', 'philhealth_no' => '12-901234567-8',
                'pagibig_no' => '7890-1234-5678', 'tin' => '789-012-345',
            ],
            [
                'first_name' => 'Marco', 'middle_name' => 'Luis', 'last_name' => 'Aquino',
                'gender' => 'male', 'civil_status' => 'single', 'birth_date' => '1999-08-17',
                'dept' => 'ENG', 'position_idx' => 3, // QA Engineer
                'date_hired' => '2024-06-01', 'employment_status' => 'probation', 'status' => 'active',
                'basic_salary' => 30000, 'email' => 'marco.aquino@acmetech.ph',
                'phone' => '0924-890-1234', 'city' => 'San Juan', 'province' => 'Metro Manila',
                'sss_no' => '34-8901234-5', 'philhealth_no' => '12-012345678-9',
                'pagibig_no' => '8901-2345-6789', 'tin' => '890-123-456',
            ],
            [
                'first_name' => 'Isabela', 'middle_name' => 'Rose', 'last_name' => 'Tan',
                'gender' => 'female', 'civil_status' => 'single', 'birth_date' => '1994-04-20',
                'dept' => 'SLS', 'position_idx' => 2, // Account Executive
                'date_hired' => '2021-01-15', 'employment_status' => 'regular', 'status' => 'active',
                'basic_salary' => 48000, 'email' => 'isabela.tan@acmetech.ph',
                'phone' => '0925-901-2345', 'city' => 'Bonifacio Global City', 'province' => 'Metro Manila',
                'sss_no' => '34-9012345-6', 'philhealth_no' => '12-123456789-0',
                'pagibig_no' => '9012-3456-7890', 'tin' => '901-234-567',
            ],
            [
                'first_name' => 'Rafael', 'middle_name' => 'Jose', 'last_name' => 'Lim',
                'gender' => 'male', 'civil_status' => 'single', 'birth_date' => '1993-06-14',
                'dept' => 'OPS', 'position_idx' => 0, // Operations Manager
                'date_hired' => '2019-11-01', 'employment_status' => 'regular', 'status' => 'active',
                'basic_salary' => 65000, 'email' => 'rafael.lim@acmetech.ph',
                'phone' => '0926-012-3456', 'city' => 'Makati', 'province' => 'Metro Manila',
                'sss_no' => '34-0123456-7', 'philhealth_no' => '12-234567890-1',
                'pagibig_no' => '0123-4567-8901', 'tin' => '012-345-678',
            ],
            [
                'first_name' => 'Camille', 'middle_name' => 'Joy', 'last_name' => 'Rivera',
                'gender' => 'female', 'civil_status' => 'single', 'birth_date' => '1998-10-09',
                'dept' => 'HR', 'position_idx' => 2, // Recruiter
                'date_hired' => '2023-02-01', 'employment_status' => 'regular', 'status' => 'active',
                'basic_salary' => 32000, 'email' => 'camille.rivera@acmetech.ph',
                'phone' => '0927-123-4567', 'city' => 'Pasig', 'province' => 'Metro Manila',
                'sss_no' => '34-1122334-5', 'philhealth_no' => '12-345678012-3',
                'pagibig_no' => '1122-3344-5566', 'tin' => '112-233-445',
            ],
            [
                'first_name' => 'Diego', 'middle_name' => 'Emmanuel', 'last_name' => 'Cruz',
                'gender' => 'male', 'civil_status' => 'married', 'birth_date' => '1991-02-28',
                'dept' => 'ENG', 'position_idx' => 1, // Senior Software Engineer
                'date_hired' => '2020-08-01', 'employment_status' => 'regular', 'status' => 'active',
                'basic_salary' => 72000, 'email' => 'diego.cruz@acmetech.ph',
                'phone' => '0928-234-5678', 'city' => 'Taguig', 'province' => 'Metro Manila',
                'sss_no' => '34-2233445-6', 'philhealth_no' => '12-456789123-4',
                'pagibig_no' => '2233-4455-6677', 'tin' => '223-344-556',
            ],
        ];

        $leaveTypes = LeaveType::all();
        $today = Carbon::today();

        foreach ($employees as $i => $data) {
            $dept = $departments[$data['dept']];
            $position = $dept->positions[$data['position_idx']];

            // Create user account
            $user = User::firstOrCreate(
                ['email' => $data['email']],
                [
                    'name' => $data['first_name'] . ' ' . $data['last_name'],
                    'password' => Hash::make('password'),
                ]
            );
            $user->assignRole('Employee');

            // Build employee record
            $empData = collect($data)->except(['dept', 'position_idx', 'email'])->toArray();
            $empData['employee_no'] = 'EMP-' . str_pad($i + 1, 4, '0', STR_PAD_LEFT);
            $empData['user_id'] = $user->id;
            $empData['department_id'] = $dept->id;
            $empData['position_id'] = $position->id;
            $empData['email'] = $data['email'];
            $empData['nationality'] = 'Filipino';
            $empData['zip_code'] = '1' . str_pad(rand(200, 800), 3, '0', STR_PAD_LEFT);
            $empData['address'] = rand(1, 999) . ' ' . collect(['Rizal', 'Mabini', 'Bonifacio', 'Luna', 'Aguinaldo'])->random() . ' St.';

            if ($data['employment_status'] === 'regular') {
                $empData['date_regularized'] = Carbon::parse($data['date_hired'])->addMonths(6)->toDateString();
            }

            $employee = Employee::firstOrCreate(
                ['employee_no' => $empData['employee_no']],
                $empData
            );

            // Leave balances (current year)
            foreach ($leaveTypes as $lt) {
                if ($lt->gender_restriction !== 'none' && $lt->gender_restriction !== $data['gender']) {
                    continue;
                }
                LeaveBalance::firstOrCreate(
                    ['employee_id' => $employee->id, 'leave_type_id' => $lt->id, 'year' => $today->year],
                    [
                        'entitled_days' => $lt->default_days,
                        'used_days' => rand(0, min(5, $lt->default_days)),
                        'carried_over' => 0,
                    ]
                );
            }

            // Attendance for the last 5 workdays
            for ($d = 4; $d >= 0; $d--) {
                $date = $today->copy()->subWeekdays($d);
                $statuses = ['present', 'present', 'present', 'late', 'present']; // mostly present
                $status = $statuses[$d] ?? 'present';
                if ($data['status'] === 'on_leave') {
                    $status = 'on_leave';
                }

                $timeIn = $status === 'late' ? '08:' . rand(16, 45) : '0' . rand(7, 8) . ':' . str_pad(rand(0, 15), 2, '0', STR_PAD_LEFT);
                $timeOut = rand(17, 18) . ':' . str_pad(rand(0, 30), 2, '0', STR_PAD_LEFT);

                Attendance::firstOrCreate(
                    ['employee_id' => $employee->id, 'date' => $date->toDateString()],
                    [
                        'time_in' => $status !== 'on_leave' ? $timeIn : null,
                        'time_out' => $status !== 'on_leave' ? $timeOut : null,
                        'status' => $status,
                        'hours_worked' => $status !== 'on_leave' ? rand(7, 9) + (rand(0, 59) / 100) : 0,
                        'overtime_hours' => rand(0, 1) ? rand(1, 3) * 0.5 : 0,
                        'source' => 'biometric',
                    ]
                );
            }
        }

        // Create some leave requests
        $vl = LeaveType::where('code', 'VL')->first();
        $sl = LeaveType::where('code', 'SL')->first();
        $sil = LeaveType::where('code', 'SIL')->first();
        $adminUser = User::where('email', 'admin@hrmis.local')->first();

        $leaveRequests = [
            ['employee_no' => 'EMP-0003', 'leave_type_id' => $vl->id, 'start' => 5, 'end' => 7, 'status' => 'pending'],
            ['employee_no' => 'EMP-0005', 'leave_type_id' => $sl->id, 'start' => 3, 'end' => 4, 'status' => 'approved'],
            ['employee_no' => 'EMP-0007', 'leave_type_id' => $vl->id, 'start' => -10, 'end' => -6, 'status' => 'approved'],
            ['employee_no' => 'EMP-0009', 'leave_type_id' => $sil->id, 'start' => 8, 'end' => 8, 'status' => 'pending'],
            ['employee_no' => 'EMP-0004', 'leave_type_id' => $vl->id, 'start' => 12, 'end' => 14, 'status' => 'pending'],
            ['employee_no' => 'EMP-0011', 'leave_type_id' => $sl->id, 'start' => -3, 'end' => -2, 'status' => 'rejected'],
        ];

        foreach ($leaveRequests as $lr) {
            $emp = Employee::where('employee_no', $lr['employee_no'])->first();
            if (! $emp) continue;

            $startDate = $today->copy()->addWeekdays($lr['start']);
            $endDate = $today->copy()->addWeekdays($lr['end']);
            $days = max(1, $startDate->diffInWeekdays($endDate) + 1);

            LeaveRequest::firstOrCreate(
                ['employee_id' => $emp->id, 'start_date' => $startDate->toDateString()],
                [
                    'leave_type_id' => $lr['leave_type_id'],
                    'end_date' => $endDate->toDateString(),
                    'days' => $days,
                    'reason' => collect(['Family event', 'Personal matters', 'Medical appointment', 'Rest and recuperation', 'Travel'])->random(),
                    'status' => $lr['status'],
                    'approved_by' => $lr['status'] !== 'pending' ? $adminUser?->id : null,
                    'approved_at' => $lr['status'] !== 'pending' ? now()->subDays(rand(1, 5)) : null,
                ]
            );
        }
    }
}
