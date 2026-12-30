import { useState } from 'react';
import { Download, Calendar } from 'lucide-react';
import { attendanceToday } from '../data/mockData';
import FilterButton from '../components/FilterButton';
import StatusBadge from '../components/StatusBadge';
import styles from './Attendance.module.scss';

const statusFilters = ['All', 'Present', 'Late', 'Absent', 'On Leave'];

const summaryVariants = [
  { key: 'Present', label: 'Present', variant: 'present' },
  { key: 'Late', label: 'Late', variant: 'late' },
  { key: 'Absent', label: 'Absent', variant: 'absent' },
  { key: 'On Leave', label: 'On Leave', variant: 'onleave' },
] as const;

export default function Attendance() {
  const [filter, setFilter] = useState('All');

  const filtered = filter === 'All' ? attendanceToday : attendanceToday.filter(a => a.status === filter);
  const counts: Record<string, number> = {
    All: attendanceToday.length,
    Present: attendanceToday.filter(a => a.status === 'Present').length,
    Late: attendanceToday.filter(a => a.status === 'Late').length,
    Absent: attendanceToday.filter(a => a.status === 'Absent').length,
    'On Leave': attendanceToday.filter(a => a.status === 'On Leave').length,
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.dateChip}>
            <Calendar size={16} />
            November 1, 2024
          </div>
        </div>
        <button className={styles.exportBtn}><Download size={16} /> Export Report</button>
      </div>

      <div className={styles.summaryGrid}>
        {summaryVariants.map(s => (
          <div key={s.key} className={styles.summaryCard}>
            <div className={`${styles.summaryIcon} ${styles[s.variant]}`}>{counts[s.key]}</div>
            <span className={styles.summaryLabel}>{s.label}</span>
          </div>
        ))}
      </div>

      <div className={styles.filterRow}>
        {statusFilters.map(f => (
          <FilterButton key={f} label={f} count={counts[f]} active={filter === f} onClick={() => setFilter(f)} />
        ))}
      </div>

      <div className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              {['Employee', 'Department', 'Time In', 'Time Out', 'Hours', 'Status'].map(h => (
                <th key={h} className={styles.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(row => (
              <tr key={row.id} className={styles.row}>
                <td className={styles.td}>
                  <div className={styles.person}>
                    <div className={styles.avatar}>{row.employee.split(' ').map(n => n[0]).join('')}</div>
                    <span className={styles.name}>{row.employee}</span>
                  </div>
                </td>
                <td className={styles.td}><span className={styles.cellText}>{row.department}</span></td>
                <td className={styles.td}><span className={styles.mono}>{row.timeIn}</span></td>
                <td className={styles.td}><span className={styles.mono}>{row.timeOut}</span></td>
                <td className={styles.td}><span className={styles.cellText}>{row.hours > 0 ? `${row.hours.toFixed(1)}h` : '-'}</span></td>
                <td className={styles.td}><StatusBadge status={row.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
