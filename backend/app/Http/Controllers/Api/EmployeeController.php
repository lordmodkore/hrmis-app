<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\AuditLog;
use App\Models\Employee;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EmployeeController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Employee::with(['department:id,name', 'position:id,title']);

        if ($request->filled('status')) {
            $query->byStatus($request->status);
        }
        if ($request->filled('department_id')) {
            $query->byDepartment($request->department_id);
        }
        if ($request->filled('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('first_name', 'like', "%{$search}%")
                  ->orWhere('last_name', 'like', "%{$search}%")
                  ->orWhere('employee_no', 'like', "%{$search}%")
                  ->orWhere('email', 'like', "%{$search}%");
            });
        }

        $employees = $query->orderBy('last_name')->paginate($request->per_page ?? 25);

        return response()->json($employees);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'employee_no' => 'required|string|unique:employees',
            'department_id' => 'required|exists:departments,id',
            'position_id' => 'required|exists:positions,id',
            'first_name' => 'required|string|max:255',
            'middle_name' => 'nullable|string|max:255',
            'last_name' => 'required|string|max:255',
            'suffix' => 'nullable|string|max:10',
            'gender' => 'nullable|in:male,female,other',
            'birth_date' => 'nullable|date',
            'civil_status' => 'nullable|in:single,married,widowed,separated,divorced',
            'nationality' => 'nullable|string|max:50',
            'address' => 'nullable|string',
            'city' => 'nullable|string|max:255',
            'province' => 'nullable|string|max:255',
            'zip_code' => 'nullable|string|max:10',
            'phone' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:255',
            'sss_no' => 'nullable|string|max:20',
            'philhealth_no' => 'nullable|string|max:20',
            'pagibig_no' => 'nullable|string|max:20',
            'tin' => 'nullable|string|max:20',
            'date_hired' => 'required|date',
            'date_regularized' => 'nullable|date',
            'employment_status' => 'required|in:probation,regular,contractual,project_based',
            'status' => 'required|in:active,on_leave,suspended,separated',
            'basic_salary' => 'required|numeric|min:0',
            'emergency_contact_name' => 'nullable|string|max:255',
            'emergency_contact_phone' => 'nullable|string|max:20',
            'emergency_contact_relationship' => 'nullable|string|max:50',
        ]);

        $employee = Employee::create($validated);

        AuditLog::log('create', 'employee', "Created employee: {$employee->full_name}", null, $validated);

        return response()->json($employee->load('department', 'position'), 201);
    }

    public function show(Employee $employee): JsonResponse
    {
        return response()->json(
            $employee->load([
                'department:id,name',
                'position:id,title,department_id',
                'user:id,name,email',
                'leaveBalances.leaveType',
            ])
        );
    }

    public function update(Request $request, Employee $employee): JsonResponse
    {
        $validated = $request->validate([
            'department_id' => 'sometimes|exists:departments,id',
            'position_id' => 'sometimes|exists:positions,id',
            'first_name' => 'sometimes|string|max:255',
            'middle_name' => 'nullable|string|max:255',
            'last_name' => 'sometimes|string|max:255',
            'suffix' => 'nullable|string|max:10',
            'gender' => 'nullable|in:male,female,other',
            'birth_date' => 'nullable|date',
            'civil_status' => 'nullable|in:single,married,widowed,separated,divorced',
            'address' => 'nullable|string',
            'city' => 'nullable|string|max:255',
            'province' => 'nullable|string|max:255',
            'zip_code' => 'nullable|string|max:10',
            'phone' => 'nullable|string|max:20',
            'email' => 'nullable|email|max:255',
            'sss_no' => 'nullable|string|max:20',
            'philhealth_no' => 'nullable|string|max:20',
            'pagibig_no' => 'nullable|string|max:20',
            'tin' => 'nullable|string|max:20',
            'date_regularized' => 'nullable|date',
            'date_separated' => 'nullable|date',
            'employment_status' => 'sometimes|in:probation,regular,contractual,project_based',
            'status' => 'sometimes|in:active,on_leave,suspended,separated',
            'basic_salary' => 'sometimes|numeric|min:0',
            'emergency_contact_name' => 'nullable|string|max:255',
            'emergency_contact_phone' => 'nullable|string|max:20',
            'emergency_contact_relationship' => 'nullable|string|max:50',
        ]);

        $oldValues = $employee->only(array_keys($validated));
        $employee->update($validated);

        AuditLog::log('update', 'employee', "Updated employee: {$employee->full_name}", $oldValues, $validated);

        return response()->json($employee->fresh()->load('department', 'position'));
    }

    public function destroy(Employee $employee): JsonResponse
    {
        AuditLog::log('delete', 'employee', "Deleted employee: {$employee->full_name}");

        $employee->delete(); // soft delete

        return response()->json(['message' => 'Employee archived']);
    }
}
