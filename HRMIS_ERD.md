# HRMIS Entity-Relationship Diagram

Reverse-engineered from Laravel migrations (`backend/database/migrations/`) and
Eloquent models (`backend/app/Models/`) as of 2026-11-03.

## ERD

```mermaid
erDiagram
    USERS {
        bigint id PK
        string name
        string email
        string password
        timestamp email_verified_at
    }

    DEPARTMENTS {
        bigint id PK
        string name
        string code
        bigint head_id FK
        text description
        boolean is_active
    }

    POSITIONS {
        bigint id PK
        string title
        bigint department_id FK
        decimal salary_grade_min
        decimal salary_grade_max
        boolean is_active
    }

    EMPLOYEES {
        bigint id PK
        string employee_no
        bigint user_id FK
        bigint department_id FK
        bigint position_id FK
        string first_name
        string last_name
        string gender
        date birth_date
        string civil_status
        string sss_no
        string philhealth_no
        string pagibig_no
        string tin
        date date_hired
        string employment_status
        string status
        decimal basic_salary
        timestamp deleted_at
    }

    ATTENDANCES {
        bigint id PK
        bigint employee_id FK
        date date
        time time_in
        time time_out
        string status
        decimal hours_worked
        decimal overtime_hours
        decimal undertime_hours
        boolean is_night_diff
        string source
    }

    LEAVE_TYPES {
        bigint id PK
        string name
        string code
        int default_days
        boolean is_paid
        boolean is_convertible
        boolean requires_medical_cert
        string gender_restriction
        boolean is_active
    }

    LEAVE_BALANCES {
        bigint id PK
        bigint employee_id FK
        bigint leave_type_id FK
        year year
        decimal entitled_days
        decimal used_days
        decimal carried_over
    }

    LEAVE_REQUESTS {
        bigint id PK
        bigint employee_id FK
        bigint leave_type_id FK
        date start_date
        date end_date
        decimal days
        string status
        bigint approved_by FK
        timestamp approved_at
        string attachment_path
    }

    PAYROLL_PERIODS {
        bigint id PK
        date start_date
        date end_date
        string frequency
        string status
        bigint computed_by FK
        bigint approved_by FK
    }

    PAYROLL_RECORDS {
        bigint id PK
        bigint payroll_period_id FK
        bigint employee_id FK
        decimal basic_pay
        decimal overtime_pay
        decimal gross_pay
        decimal sss_ee
        decimal sss_er
        decimal philhealth_ee
        decimal philhealth_er
        decimal pagibig_ee
        decimal pagibig_er
        decimal withholding_tax
        decimal total_deductions
        decimal net_pay
    }

    REVIEW_CYCLES {
        bigint id PK
        string name
        date start_date
        date end_date
        string status
    }

    PERFORMANCE_REVIEWS {
        bigint id PK
        bigint review_cycle_id FK
        bigint employee_id FK
        bigint reviewer_id FK
        decimal rating
        text strengths
        text improvements
        text goals
        string status
        timestamp submitted_at
    }

    DOCUMENTS {
        bigint id PK
        string title
        string category
        string file_name
        string file_path
        string file_type
        bigint file_size
        bigint uploaded_by FK
        bigint department_id FK
        boolean is_public
        timestamp deleted_at
    }

    AUDIT_LOGS {
        bigint id PK
        bigint user_id FK
        string user_name
        string action
        string module
        string description
        json old_values
        json new_values
        string ip_address
    }

    COMPANY_SETTINGS {
        bigint id PK
        string key
        text value
        string group
        string type
    }

    HOLIDAYS {
        bigint id PK
        string name
        date date
        string type
        boolean is_recurring
    }

    ROLES {
        bigint id PK
        string name
        string guard_name
    }

    PERMISSIONS {
        bigint id PK
        string name
        string guard_name
    }

    USERS ||--o| EMPLOYEES : "has linked account"
    USERS |o--o{ DEPARTMENTS : "heads (nullable)"
    DEPARTMENTS ||--o{ POSITIONS : "has"
    DEPARTMENTS ||--o{ EMPLOYEES : "employs"
    POSITIONS ||--o{ EMPLOYEES : "assigned to"
    EMPLOYEES ||--o{ ATTENDANCES : "logs"
    EMPLOYEES ||--o{ LEAVE_BALANCES : "accrues"
    LEAVE_TYPES ||--o{ LEAVE_BALANCES : "defines"
    EMPLOYEES ||--o{ LEAVE_REQUESTS : "files"
    LEAVE_TYPES ||--o{ LEAVE_REQUESTS : "categorizes"
    USERS |o--o{ LEAVE_REQUESTS : "approves (nullable)"
    PAYROLL_PERIODS ||--o{ PAYROLL_RECORDS : "contains"
    EMPLOYEES ||--o{ PAYROLL_RECORDS : "paid in"
    USERS |o--o{ PAYROLL_PERIODS : "computes (nullable)"
    USERS |o--o{ PAYROLL_PERIODS : "approves (nullable)"
    REVIEW_CYCLES ||--o{ PERFORMANCE_REVIEWS : "contains"
    EMPLOYEES ||--o{ PERFORMANCE_REVIEWS : "is reviewed in"
    USERS ||--o{ PERFORMANCE_REVIEWS : "conducts as reviewer"
    USERS ||--o{ DOCUMENTS : "uploads"
    DEPARTMENTS |o--o{ DOCUMENTS : "scoped to (nullable)"
    USERS |o--o{ AUDIT_LOGS : "performs (nullable)"
    USERS }o--o{ ROLES : "assigned via model_has_roles"
    USERS }o--o{ PERMISSIONS : "direct grant via model_has_permissions"
    ROLES }o--o{ PERMISSIONS : "granted via role_has_permissions"
```

## Entity reference

| Entity | Purpose |
|---|---|
| USERS | Login/auth account (Sanctum), optionally linked 1:1 to an Employee record; also the actor for approvals, roles, audit logs |
| DEPARTMENTS | Org unit; has a head (a User) and owns Positions, Employees, Documents |
| POSITIONS | Job title/role within a Department, with a salary grade range |
| EMPLOYEES | Core HR record: personal info, PH government IDs (SSS/PhilHealth/Pag-IBIG/TIN), employment status, basic salary; soft-deletable |
| ATTENDANCES | Daily time-in/out record per employee, with computed hours/overtime/undertime and night differential flag |
| LEAVE_TYPES | Catalog of leave categories (vacation, sick, maternity, paternity, SIL, solo parent, VAWC, etc.) with PH-specific rules |
| LEAVE_BALANCES | Per-employee, per-leave-type, per-year entitlement/usage/carry-over tracking |
| LEAVE_REQUESTS | Employee-filed leave application with approval workflow |
| PAYROLL_PERIODS | A pay run window (semi-monthly/monthly/bi-weekly) with its own approval workflow |
| PAYROLL_RECORDS | Per-employee computed pay for a period: earnings, PH mandatory deductions (SSS/PhilHealth/Pag-IBIG/withholding tax), net pay |
| REVIEW_CYCLES | A performance review period (e.g. "Q4 2024 Performance Review") |
| PERFORMANCE_REVIEWS | One review per employee per cycle, scored and written by a reviewer (a User) |
| DOCUMENTS | File repository (policies, reports, templates, compliance docs), optionally department-scoped or public |
| AUDIT_LOGS | Immutable log of create/update/delete/login/logout/export/import actions across modules, with before/after JSON snapshots |
| COMPANY_SETTINGS | Global key/value config (payroll, attendance, notifications, appearance groups) |
| HOLIDAYS | PH holiday calendar (regular / special non-working / special working), used for holiday pay computation |
| ROLES / PERMISSIONS | Spatie RBAC: roles and permissions assigned to Users via polymorphic pivot tables (`model_has_roles`, `model_has_permissions`, `role_has_permissions`) |

## Assumptions / things to confirm with the user

1. **User ↔ Employee is optional 1:1** (`employees.user_id` nullable) — meaning an Employee can exist without system login access (e.g. not yet onboarded to self-service). Confirm this is intended, not a gap.
2. **Department head and payroll computed_by/approved_by all point to `users`, not `employees`** — meaning a department head or payroll approver must have a login account; if an Employee without a User account should be able to hold these roles, the FK target needs to change.
3. **No direct employee ↔ document link** — Documents are department-scoped or global/public, not assigned to individual employees (no personnel-file-per-employee concept yet, e.g. 201 file equivalent). Confirm whether an `employee_documents` table is planned.
4. **No explicit "manager"/org-chart field on Employee** — reporting lines are only implied via Department → head (a User), not a direct manager_id on Employee. If direct-report hierarchies are needed, this is a gap.
5. **Payroll loan tracking (`sss_loan`, `pagibig_loan`) is flattened into `payroll_records`** rather than having their own loan/amortization entities — fine for simple computation but won't track loan balances over time or partial payments. Flag if loan management is in scope.
6. **No benefits/13th-month-accrual or employee dependents/beneficiaries tables** — common in PH HR systems (e.g. for HMO dependents, SSS beneficiaries) but not present. Confirm out of scope for now.
7. **Spatie permission tables use polymorphic `model_type`/`model_id`**, so technically any model (not just User) could hold roles — diagram shows it as User-only since that's the only model using `HasRoles` today.
8. Frontend app (if any) was not inspected in this pass — this ERD reflects only the Laravel backend schema.
