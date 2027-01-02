<?php

namespace Database\Seeders;

use App\Models\Attendance;
use App\Models\Department;
use App\Models\Employee;
use App\Models\LeaveRequest;
use App\Models\LeaveType;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class DemoDataSeeder extends Seeder
{
    // Repeats over the staff list, in employee number order
    private const ATTENDANCE_MIX = [
        'present', 'late', 'present', 'present', 'absent', 'present',
        'on_leave', 'present', 'late', 'present', 'present', 'absent',
    ];

    public function run(): void
    {
        $today = Carbon::today();

        $this->seedEmployees($today);
        $this->seedAttendance($today);
        $this->seedPendingLeave($today);
    }

    private function seedEmployees(Carbon $today): void
    {
        $departments = Department::with('positions')->get()->keyBy('code');
        $thisMonth = $today->copy()->startOfMonth()->toDateString();

        // [employee_no, first name, last name, gender, department, position, date hired, salary]
        $employees = [
            ['EMP-0013', 'Bianca', 'Navarro', 'female', 'ENG', 'Software Engineer', '2021-05-17', 52000],
            ['EMP-0014', 'Paolo', 'Ramos', 'male', 'ENG', 'QA Engineer', '2022-10-03', 36000],
            ['EMP-0015', 'Katrina', 'Flores', 'female', 'MKT', 'Marketing Manager', '2018-08-06', 68000],
            ['EMP-0016', 'Miguel', 'Castillo', 'male', 'SLS', 'Sales Manager', '2019-03-11', 72000],
            ['EMP-0017', 'Andrea', 'Domingo', 'female', 'SLS', 'Sales Representative', '2023-01-09', 27000],
            ['EMP-0018', 'Joshua', 'Pascual', 'male', 'OPS', 'Office Coordinator', '2022-06-20', 26000],
            ['EMP-0019', 'Lorraine', 'Salazar', 'female', 'FIN', 'Payroll Specialist', '2020-11-16', 33000],
            ['EMP-0020', 'Gabriel', 'Soriano', 'male', 'HR', 'HR Officer', '2021-07-05', 34000],
            ['EMP-0021', 'Nicole', 'Valdez', 'female', 'MKT', 'Content Writer', '2023-04-24', 28000],
            ['EMP-0022', 'Enzo', 'Manalo', 'male', 'ENG', 'Software Engineer', $thisMonth, 40000],
            ['EMP-0023', 'Theresa', 'Ocampo', 'female', 'OPS', 'Admin Assistant', $thisMonth, 21000],
            ['EMP-0024', 'Vincent', 'Chua', 'male', 'SLS', 'Sales Representative', $thisMonth, 24000],
        ];

        foreach ($employees as [$employeeNo, $firstName, $lastName, $gender, $code, $title, $dateHired, $salary]) {
            $department = $departments[$code];
            $isNew = $dateHired === $thisMonth;

            Employee::firstOrCreate(
                ['employee_no' => $employeeNo],
                [
                    'department_id' => $department->id,
                    'position_id' => $department->positions->firstWhere('title', $title)->id,
                    'first_name' => $firstName,
                    'last_name' => $lastName,
                    'gender' => $gender,
                    'email' => strtolower("$firstName.$lastName") . '@acmetech.ph',
                    'city' => 'Makati',
                    'province' => 'Metro Manila',
                    'date_hired' => $dateHired,
                    'date_regularized' => $isNew ? null : Carbon::parse($dateHired)->addMonths(6)->toDateString(),
                    'employment_status' => $isNew ? 'probation' : 'regular',
                    'status' => 'active',
                    'basic_salary' => $salary,
                ]
            );
        }
    }

    private function seedAttendance(Carbon $today): void
    {
        $employees = Employee::whereIn('status', ['active', 'on_leave'])->orderBy('employee_no')->get();

        foreach ($employees as $i => $employee) {
            $status = $employee->status === 'on_leave'
                ? 'on_leave'
                : self::ATTENDANCE_MIX[$i % count(self::ATTENDANCE_MIX)];
            $atWork = in_array($status, ['present', 'late'], true);

            // whereDate, because SQLite stores the date with a time
            Attendance::whereDate('date', $today)->firstOrCreate(
                ['employee_id' => $employee->id],
                [
                    'date' => $today->toDateString(),
                    'time_in' => $atWork ? ($status === 'late' ? '08:32' : '07:55') : null,
                    'time_out' => $atWork ? '17:05' : null,
                    'status' => $status,
                    'hours_worked' => $atWork ? 8 : 0,
                    'source' => $atWork ? 'biometric' : 'system',
                ]
            );
        }
    }

    private function seedPendingLeave(Carbon $today): void
    {
        $leaveTypeIds = LeaveType::pluck('id', 'code');

        // [employee_no, leave type, first and last day in workdays from today, reason]
        $requests = [
            ['EMP-0015', 'VL', 2, 4, 'Family reunion in Cebu'],
            ['EMP-0018', 'SL', 1, 1, 'Scheduled medical check-up'],
            ['EMP-0013', 'VL', 6, 10, 'Out-of-town trip'],
            ['EMP-0021', 'SIL', 4, 4, 'Renewal of government IDs'],
            ['EMP-0016', 'VL', 9, 10, "Child's school event"],
            ['EMP-0020', 'SPL', 3, 3, 'Parent-teacher conference'],
        ];

        foreach ($requests as [$employeeNo, $code, $start, $end, $reason]) {
            $employee = Employee::where('employee_no', $employeeNo)->first();
            if (! $employee) continue;

            // Matched on the reason: the dates move with the day the seeder runs
            LeaveRequest::firstOrCreate(
                ['employee_id' => $employee->id, 'reason' => $reason],
                [
                    'leave_type_id' => $leaveTypeIds[$code],
                    'start_date' => $today->copy()->addWeekdays($start)->toDateString(),
                    'end_date' => $today->copy()->addWeekdays($end)->toDateString(),
                    'days' => $end - $start + 1,
                    'status' => 'pending',
                ]
            );
        }
    }
}
