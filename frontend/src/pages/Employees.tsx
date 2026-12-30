import { useState } from 'react';
import { Plus, Search, Download, MoreHorizontal } from 'lucide-react';
import { employees as initialEmployees, departments, type Employee } from '../data/mockData';
import FilterButton from '../components/FilterButton';
import StatusBadge from '../components/StatusBadge';
import EmployeeEditModal from '../components/EmployeeEditModal';
import styles from './Employees.module.scss';

const statusFilters = [
  { label: 'All', value: 'All' },
  { label: 'Active', value: 'Active' },
  { label: 'On Leave', value: 'On leave' },
  { label: 'Probation', value: 'Probation' },
];

export default function Employees() {
  const [employees, setEmployees] = useState<Employee[]>(initialEmployees);
  const [statusFilter, setStatusFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Employee | null>(null);

  const filtered = employees.filter(e => {
    if (statusFilter !== 'All' && e.status !== statusFilter) return false;
    if (deptFilter !== 'All' && e.department !== deptFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return `${e.firstName} ${e.lastName}`.toLowerCase().includes(q) || e.employeeNo.toLowerCase().includes(q);
    }
    return true;
  });

  const counts = {
    All: employees.length,
    Active: employees.filter(e => e.status === 'Active').length,
    'On leave': employees.filter(e => e.status === 'On leave').length,
    Probation: employees.filter(e => e.status === 'Probation').length,
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.search}>
          <Search size={18} />
          <input
            type="text"
            placeholder="Search employees..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className={styles.searchInput}
          />
        </div>
        <div className={styles.actions}>
          <button className={styles.exportBtn}><Download size={16} /> Export</button>
          <button className={styles.addBtn}><Plus size={16} /> Add Employee</button>
        </div>
      </div>

      <div className={styles.filterRow}>
        {statusFilters.map(f => (
          <FilterButton
            key={f.value}
            label={f.label}
            count={counts[f.value as keyof typeof counts]}
            active={statusFilter === f.value}
            onClick={() => setStatusFilter(f.value)}
          />
        ))}
      </div>

      <div className={styles.filterRow}>
        {departments.map(d => (
          <FilterButton key={d} label={d} active={deptFilter === d} onClick={() => setDeptFilter(d)} showCheck />
        ))}
      </div>

      <div className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th className={styles.th}>Employee</th>
              <th className={styles.th}>ID</th>
              <th className={styles.th}>Department</th>
              <th className={styles.th}>Position</th>
              <th className={styles.th}>Status</th>
              <th className={styles.th}>Date Hired</th>
              <th className={styles.thIcon}></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(emp => (
              <tr key={emp.id} className={styles.row}>
                <td className={styles.td}>
                  <div className={styles.person}>
                    <div className={styles.avatar}>{emp.avatar}</div>
                    <div>
                      <div className={styles.name}>{emp.firstName} {emp.lastName}</div>
                      <div className={styles.email}>{emp.email}</div>
                    </div>
                  </div>
                </td>
                <td className={styles.td}><span className={styles.mono}>{emp.employeeNo}</span></td>
                <td className={styles.td}><span className={styles.cellText}>{emp.department}</span></td>
                <td className={styles.td}><span className={styles.cellText}>{emp.position}</span></td>
                <td className={styles.td}><StatusBadge status={emp.status} /></td>
                <td className={styles.td}><span className={styles.cellMuted}>{emp.dateHired}</span></td>
                <td className={styles.td}>
                  <button className={styles.moreBtn} onClick={() => setEditing(emp)}><MoreHorizontal size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && <div className={styles.empty}>No employees match your filters</div>}
      </div>

      {editing && (
        <EmployeeEditModal
          employee={editing}
          onClose={() => setEditing(null)}
          onSave={updated => {
            setEmployees(prev => prev.map(e => (e.id === updated.id ? updated : e)));
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}
