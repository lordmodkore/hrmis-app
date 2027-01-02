<?php

use App\Http\Controllers\Api\AttendanceController;
use App\Http\Controllers\Api\AuditLogController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\DepartmentController;
use App\Http\Controllers\Api\DocumentController;
use App\Http\Controllers\Api\EmployeeController;
use App\Http\Controllers\Api\LeaveController;
use App\Http\Controllers\Api\PayrollController;
use App\Http\Controllers\Api\PerformanceController;
use App\Http\Controllers\Api\SettingController;
use Illuminate\Support\Facades\Route;

// ── Public ──
Route::post('/login', [AuthController::class, 'login']);

// ── Authenticated ──
Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::post('/change-password', [AuthController::class, 'changePassword']);

    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index']);

    // Departments
    Route::get('/departments', [DepartmentController::class, 'index']);
    Route::get('/departments/{department}', [DepartmentController::class, 'show']);

    // Employees
    Route::apiResource('employees', EmployeeController::class);

    // Attendance
    Route::get('/attendance/summary', [AttendanceController::class, 'summary']);
    Route::apiResource('attendance', AttendanceController::class)->only(['index', 'store', 'update']);

    // Leave
    Route::get('/leave/types', [LeaveController::class, 'types']);
    Route::get('/leave/balances', [LeaveController::class, 'balances']);
    Route::apiResource('leave-requests', LeaveController::class)->only(['index', 'store']);
    Route::post('/leave-requests/{leaveRequest}/approve', [LeaveController::class, 'approve']);
    Route::post('/leave-requests/{leaveRequest}/reject', [LeaveController::class, 'reject']);

    // Payroll
    Route::post('/payroll/run', [PayrollController::class, 'run']);
    Route::get('/payroll/periods', [PayrollController::class, 'periods']);
    Route::post('/payroll/periods', [PayrollController::class, 'createPeriod']);
    Route::get('/payroll/periods/{payrollPeriod}/records', [PayrollController::class, 'index']);
    Route::post('/payroll/periods/{payrollPeriod}/compute', [PayrollController::class, 'compute']);
    Route::post('/payroll/periods/{payrollPeriod}/approve', [PayrollController::class, 'approve']);
    Route::get('/payroll/periods/{payrollPeriod}/summary', [PayrollController::class, 'summary']);

    // Performance
    Route::get('/performance/cycles', [PerformanceController::class, 'cycles']);
    Route::apiResource('performance-reviews', PerformanceController::class)->only(['index', 'store', 'update']);

    // Documents
    Route::apiResource('documents', DocumentController::class)->only(['index', 'store', 'show', 'destroy']);
    Route::get('/documents/{document}/download', [DocumentController::class, 'download']);

    // Settings
    Route::get('/settings', [SettingController::class, 'index']);
    Route::put('/settings', [SettingController::class, 'update']);
    Route::get('/settings/holidays', [SettingController::class, 'holidays']);
    Route::post('/settings/holidays', [SettingController::class, 'storeHoliday']);
    Route::delete('/settings/holidays/{holiday}', [SettingController::class, 'destroyHoliday']);

    // Audit Logs
    Route::get('/audit-logs', [AuditLogController::class, 'index']);
});
