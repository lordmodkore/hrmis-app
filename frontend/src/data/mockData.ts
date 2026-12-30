// PH-specific mock data for HRMIS prototype

export const employees = [
  { id: 1, employeeNo: 'EMP-0001', firstName: 'Juan', lastName: 'Dela Cruz', department: 'Engineering', position: 'Senior Developer', status: 'Active', dateHired: '2021-03-15', email: 'juan.delacruz@company.ph', avatar: 'JD', tin: '123-456-789-001', sssNo: '34-1234567-1', philhealthNo: '12-345678901-1', pagibigNo: '1234-5678-9001' },
  { id: 2, employeeNo: 'EMP-0002', firstName: 'Maria', lastName: 'Santos', department: 'HR', position: 'HR Manager', status: 'Active', dateHired: '2019-08-01', email: 'maria.santos@company.ph', avatar: 'MS', tin: '123-456-789-002', sssNo: '34-1234567-2', philhealthNo: '12-345678901-2', pagibigNo: '1234-5678-9002' },
  { id: 3, employeeNo: 'EMP-0003', firstName: 'Jose', lastName: 'Reyes', department: 'Finance', position: 'Accountant', status: 'Active', dateHired: '2022-01-10', email: 'jose.reyes@company.ph', avatar: 'JR', tin: '123-456-789-003', sssNo: '34-1234567-3', philhealthNo: '12-345678901-3', pagibigNo: '1234-5678-9003' },
  { id: 4, employeeNo: 'EMP-0004', firstName: 'Ana', lastName: 'Garcia', department: 'Marketing', position: 'Marketing Lead', status: 'On leave', dateHired: '2020-06-22', email: 'ana.garcia@company.ph', avatar: 'AG', tin: '123-456-789-004', sssNo: '34-1234567-4', philhealthNo: '12-345678901-4', pagibigNo: '1234-5678-9004' },
  { id: 5, employeeNo: 'EMP-0005', firstName: 'Pedro', lastName: 'Bautista', department: 'Engineering', position: 'Junior Developer', status: 'Probation', dateHired: '2024-09-01', email: 'pedro.bautista@company.ph', avatar: 'PB', tin: '123-456-789-005', sssNo: '34-1234567-5', philhealthNo: '12-345678901-5', pagibigNo: '1234-5678-9005' },
  { id: 6, employeeNo: 'EMP-0006', firstName: 'Carmen', lastName: 'Lim', department: 'Operations', position: 'Operations Manager', status: 'Active', dateHired: '2018-11-15', email: 'carmen.lim@company.ph', avatar: 'CL', tin: '123-456-789-006', sssNo: '34-1234567-6', philhealthNo: '12-345678901-6', pagibigNo: '1234-5678-9006' },
  { id: 7, employeeNo: 'EMP-0007', firstName: 'Ricardo', lastName: 'Tan', department: 'Engineering', position: 'Tech Lead', status: 'Active', dateHired: '2020-02-03', email: 'ricardo.tan@company.ph', avatar: 'RT', tin: '123-456-789-007', sssNo: '34-1234567-7', philhealthNo: '12-345678901-7', pagibigNo: '1234-5678-9007' },
  { id: 8, employeeNo: 'EMP-0008', firstName: 'Luz', lastName: 'Mendoza', department: 'Finance', position: 'Finance Director', status: 'Active', dateHired: '2017-05-20', email: 'luz.mendoza@company.ph', avatar: 'LM', tin: '123-456-789-008', sssNo: '34-1234567-8', philhealthNo: '12-345678901-8', pagibigNo: '1234-5678-9008' },
  { id: 9, employeeNo: 'EMP-0009', firstName: 'Miguel', lastName: 'Aquino', department: 'Marketing', position: 'Content Specialist', status: 'Active', dateHired: '2023-04-12', email: 'miguel.aquino@company.ph', avatar: 'MA', tin: '123-456-789-009', sssNo: '34-1234567-9', philhealthNo: '12-345678901-9', pagibigNo: '1234-5678-9009' },
  { id: 10, employeeNo: 'EMP-0010', firstName: 'Rosa', lastName: 'Fernandez', department: 'HR', position: 'Recruiter', status: 'Probation', dateHired: '2024-10-01', email: 'rosa.fernandez@company.ph', avatar: 'RF', tin: '123-456-789-010', sssNo: '34-1234567-10', philhealthNo: '12-345678901-10', pagibigNo: '1234-5678-9010' },
  { id: 11, employeeNo: 'EMP-0011', firstName: 'Angelo', lastName: 'Cruz', department: 'Engineering', position: 'QA Engineer', status: 'Active', dateHired: '2022-07-18', email: 'angelo.cruz@company.ph', avatar: 'AC', tin: '123-456-789-011', sssNo: '34-1234567-11', philhealthNo: '12-345678901-11', pagibigNo: '1234-5678-9011' },
  { id: 12, employeeNo: 'EMP-0012', firstName: 'Patricia', lastName: 'Villanueva', department: 'Operations', position: 'Admin Assistant', status: 'On leave', dateHired: '2021-09-05', email: 'patricia.villanueva@company.ph', avatar: 'PV', tin: '123-456-789-012', sssNo: '34-1234567-12', philhealthNo: '12-345678901-12', pagibigNo: '1234-5678-9012' },
];

export type Employee = (typeof employees)[number];

export const departments = ['All', 'Engineering', 'HR', 'Finance', 'Marketing', 'Operations'];

export const attendanceToday = [
  { id: 1, employee: 'Juan Dela Cruz', department: 'Engineering', timeIn: '08:02', timeOut: '17:05', status: 'Present', hours: 8.05 },
  { id: 2, employee: 'Maria Santos', department: 'HR', timeIn: '07:55', timeOut: '17:00', status: 'Present', hours: 8.08 },
  { id: 3, employee: 'Jose Reyes', department: 'Finance', timeIn: '08:22', timeOut: '17:30', status: 'Late', hours: 8.13 },
  { id: 4, employee: 'Ana Garcia', department: 'Marketing', timeIn: '-', timeOut: '-', status: 'On Leave', hours: 0 },
  { id: 5, employee: 'Pedro Bautista', department: 'Engineering', timeIn: '08:00', timeOut: '-', status: 'Present', hours: 4.5 },
  { id: 6, employee: 'Carmen Lim', department: 'Operations', timeIn: '07:45', timeOut: '17:00', status: 'Present', hours: 8.25 },
  { id: 7, employee: 'Ricardo Tan', department: 'Engineering', timeIn: '08:10', timeOut: '18:30', status: 'Present', hours: 9.33 },
  { id: 8, employee: 'Luz Mendoza', department: 'Finance', timeIn: '08:05', timeOut: '17:15', status: 'Present', hours: 8.17 },
  { id: 9, employee: 'Miguel Aquino', department: 'Marketing', timeIn: '-', timeOut: '-', status: 'Absent', hours: 0 },
  { id: 10, employee: 'Rosa Fernandez', department: 'HR', timeIn: '08:30', timeOut: '17:00', status: 'Late', hours: 7.5 },
];

export const leaveRequests = [
  { id: 1, employee: 'Ana Garcia', type: 'Vacation Leave', startDate: '2024-11-04', endDate: '2024-11-08', days: 5, status: 'Approved', reason: 'Family vacation in Boracay' },
  { id: 2, employee: 'Pedro Bautista', type: 'Sick Leave', startDate: '2024-11-11', endDate: '2024-11-11', days: 1, status: 'Pending', reason: 'Medical checkup' },
  { id: 3, employee: 'Patricia Villanueva', type: 'Maternity Leave', startDate: '2024-10-15', endDate: '2025-01-23', days: 105, status: 'Approved', reason: 'Maternity leave' },
  { id: 4, employee: 'Miguel Aquino', type: 'Service Incentive', startDate: '2024-11-15', endDate: '2024-11-15', days: 1, status: 'Pending', reason: 'Personal errand' },
  { id: 5, employee: 'Juan Dela Cruz', type: 'Vacation Leave', startDate: '2024-12-23', endDate: '2024-12-27', days: 3, status: 'Pending', reason: 'Christmas holiday' },
  { id: 6, employee: 'Carmen Lim', type: 'Sick Leave', startDate: '2024-10-28', endDate: '2024-10-29', days: 2, status: 'Approved', reason: 'Flu' },
  { id: 7, employee: 'Jose Reyes', type: 'Vacation Leave', startDate: '2024-11-01', endDate: '2024-11-01', days: 1, status: 'Rejected', reason: 'Conflict with deadline' },
];

export const payrollSummary = {
  period: 'Oct 16 – 31, 2024',
  totalGross: 2847500,
  totalNet: 2156200,
  totalDeductions: 691300,
  sss: 145800,
  philhealth: 98500,
  pagibig: 48200,
  tax: 298800,
  otherDeductions: 100000,
  employeeCount: 247,
};

export const payrollRecords = [
  { id: 1, employee: 'Juan Dela Cruz', basic: 35000, overtime: 4375, gross: 39375, sss: 1350, philhealth: 875, pagibig: 200, tax: 5106, net: 31844 },
  { id: 2, employee: 'Maria Santos', basic: 45000, overtime: 0, gross: 45000, sss: 1350, philhealth: 1125, pagibig: 200, tax: 7917, net: 34408 },
  { id: 3, employee: 'Jose Reyes', basic: 30000, overtime: 1875, gross: 31875, sss: 1350, philhealth: 750, pagibig: 200, tax: 3594, net: 25981 },
  { id: 4, employee: 'Ricardo Tan', basic: 55000, overtime: 6875, gross: 61875, sss: 1350, philhealth: 1375, pagibig: 200, tax: 12135, net: 46815 },
  { id: 5, employee: 'Carmen Lim', basic: 42000, overtime: 0, gross: 42000, sss: 1350, philhealth: 1050, pagibig: 200, tax: 7000, net: 32400 },
  { id: 6, employee: 'Luz Mendoza', basic: 65000, overtime: 0, gross: 65000, sss: 1350, philhealth: 1625, pagibig: 200, tax: 13906, net: 47919 },
];

export const performanceReviews = [
  { id: 1, employee: 'Juan Dela Cruz', department: 'Engineering', rating: 4.5, status: 'Complete', reviewer: 'Ricardo Tan' },
  { id: 2, employee: 'Maria Santos', department: 'HR', rating: 4.8, status: 'Complete', reviewer: 'Luz Mendoza' },
  { id: 3, employee: 'Jose Reyes', department: 'Finance', rating: 3.9, status: 'Complete', reviewer: 'Luz Mendoza' },
  { id: 4, employee: 'Pedro Bautista', department: 'Engineering', rating: 0, status: 'Pending', reviewer: 'Ricardo Tan' },
  { id: 5, employee: 'Carmen Lim', department: 'Operations', rating: 4.2, status: 'Complete', reviewer: 'Luz Mendoza' },
  { id: 6, employee: 'Angelo Cruz', department: 'Engineering', rating: 0, status: 'Not Started', reviewer: 'Ricardo Tan' },
  { id: 7, employee: 'Miguel Aquino', department: 'Marketing', rating: 3.5, status: 'Complete', reviewer: 'Ana Garcia' },
];

export const auditLogs = [
  { id: 1, user: 'Maria Santos', action: 'Create', module: 'Employee', detail: 'Added new employee Rosa Fernandez', timestamp: '2024-11-01 14:32', ip: '192.168.1.45' },
  { id: 2, user: 'System', action: 'Update', module: 'Payroll', detail: 'Payroll computed for Oct 16-31 period', timestamp: '2024-11-01 12:00', ip: '10.0.0.1' },
  { id: 3, user: 'Maria Santos', action: 'Update', module: 'Leave', detail: 'Approved leave request #3 for Patricia Villanueva', timestamp: '2024-10-30 09:15', ip: '192.168.1.45' },
  { id: 4, user: 'Juan Dela Cruz', action: 'Create', module: 'Leave', detail: 'Filed vacation leave Dec 23-27', timestamp: '2024-10-29 16:45', ip: '192.168.1.102' },
  { id: 5, user: 'Ricardo Tan', action: 'Update', module: 'Performance', detail: 'Submitted review for Juan Dela Cruz', timestamp: '2024-10-28 11:20', ip: '192.168.1.88' },
  { id: 6, user: 'Admin', action: 'Update', module: 'Settings', detail: 'Updated holiday calendar for 2025', timestamp: '2024-10-25 10:00', ip: '192.168.1.1' },
  { id: 7, user: 'Maria Santos', action: 'Delete', module: 'Document', detail: 'Removed expired medical certificate for Jose Reyes', timestamp: '2024-10-24 15:30', ip: '192.168.1.45' },
  { id: 8, user: 'System', action: 'Create', module: 'Attendance', detail: 'Biometric data imported for Oct 24', timestamp: '2024-10-24 08:00', ip: '10.0.0.1' },
];

export const dashboardStats = {
  totalEmployees: 247,
  activeToday: 231,
  onLeave: 8,
  pendingLeaves: 3,
  openPositions: 5,
  newHires: 12,
  attendanceRate: 96.2,
  overtimeHours: 342,
};

export const monthlyHeadcount = [
  { month: 'Jun', count: 232 },
  { month: 'Jul', count: 235 },
  { month: 'Aug', count: 238 },
  { month: 'Sep', count: 241 },
  { month: 'Oct', count: 244 },
  { month: 'Nov', count: 247 },
];

export const departmentDistribution = [
  { name: 'Engineering', count: 82, color: '#D97757' },
  { name: 'Operations', count: 45, color: '#227A55' },
  { name: 'Finance', count: 38, color: '#B8860B' },
  { name: 'Marketing', count: 35, color: '#7C5CC4' },
  { name: 'HR', count: 28, color: '#5C7C99' },
  { name: 'Admin', count: 19, color: '#B3433A' },
];

export const formatCurrency = (amount: number) =>
  '₱' + amount.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const formatNumber = (n: number) => n.toLocaleString();
