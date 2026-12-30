<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;

class RolePermissionSeeder extends Seeder
{
    public function run(): void
    {
        // Permissions
        $modules = [
            'employee', 'attendance', 'leave', 'payroll',
            'performance', 'document', 'settings', 'audit_log',
        ];
        $actions = ['view', 'create', 'update', 'delete'];

        foreach ($modules as $module) {
            foreach ($actions as $action) {
                Permission::firstOrCreate(['name' => "{$module}.{$action}", 'guard_name' => 'web']);
            }
        }

        // Extra permissions
        Permission::firstOrCreate(['name' => 'payroll.compute', 'guard_name' => 'web']);
        Permission::firstOrCreate(['name' => 'payroll.approve', 'guard_name' => 'web']);
        Permission::firstOrCreate(['name' => 'leave.approve', 'guard_name' => 'web']);

        // Roles
        $superAdmin = Role::firstOrCreate(['name' => 'Super Admin', 'guard_name' => 'web']);
        $hrManager = Role::firstOrCreate(['name' => 'HR Manager', 'guard_name' => 'web']);
        $hrStaff = Role::firstOrCreate(['name' => 'HR Staff', 'guard_name' => 'web']);
        $manager = Role::firstOrCreate(['name' => 'Manager', 'guard_name' => 'web']);
        $employee = Role::firstOrCreate(['name' => 'Employee', 'guard_name' => 'web']);

        // Super Admin gets everything
        $superAdmin->syncPermissions(Permission::all());

        // HR Manager
        $hrManager->syncPermissions(Permission::whereNotIn('name', [
            'settings.delete', 'audit_log.delete',
        ])->get());

        // HR Staff — view + create most, no payroll approve
        $hrStaff->syncPermissions(Permission::whereIn('name', [
            'employee.view', 'employee.create', 'employee.update',
            'attendance.view', 'attendance.create', 'attendance.update',
            'leave.view', 'leave.create', 'leave.update',
            'payroll.view',
            'performance.view', 'performance.create', 'performance.update',
            'document.view', 'document.create',
        ])->get());

        // Manager — view, leave approve
        $manager->syncPermissions(Permission::whereIn('name', [
            'employee.view',
            'attendance.view',
            'leave.view', 'leave.approve',
            'performance.view', 'performance.create', 'performance.update',
            'document.view',
        ])->get());

        // Employee — own-record view
        $employee->syncPermissions(Permission::whereIn('name', [
            'attendance.view',
            'leave.view', 'leave.create',
            'performance.view',
            'document.view',
        ])->get());

        // Create default Super Admin user
        $admin = User::firstOrCreate(
            ['email' => 'admin@hrmis.local'],
            [
                'name' => 'Maria Santos',
                'password' => Hash::make('password'),
            ]
        );
        $admin->assignRole('Super Admin');

        // Create HR Manager user
        $hr = User::firstOrCreate(
            ['email' => 'hr@hrmis.local'],
            [
                'name' => 'Juan Dela Cruz',
                'password' => Hash::make('password'),
            ]
        );
        $hr->assignRole('HR Manager');
    }
}
