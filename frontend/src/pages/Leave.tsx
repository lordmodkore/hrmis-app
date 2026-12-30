import { useState } from 'react';
import { Plus } from 'lucide-react';
import { leaveRequests } from '../data/mockData';
import FilterButton from '../components/FilterButton';
import StatusBadge from '../components/StatusBadge';
import styles from './Leave.module.scss';

const statusFilters = ['All', 'Pending', 'Approved', 'Rejected'];
const typeFilters = ['All Types', 'Vacation Leave', 'Sick Leave', 'Maternity Leave', 'Service Incentive'];

const balances = [
  { label: 'Vacation Leave', used: 5, total: 15, color: '#D97757' },
  { label: 'Sick Leave', used: 3, total: 15, color: '#3F7D54' },
  { label: 'Service Incentive', used: 1, total: 5, color: '#B8860B' },
  { label: 'Maternity/Paternity', used: 0, total: 105, color: '#7C5CC4' },
];

export default function Leave() {
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All Types');

  const filtered = leaveRequests.filter(l => {
    if (statusFilter !== 'All' && l.status !== statusFilter) return false;
    if (typeFilter !== 'All Types' && l.type !== typeFilter) return false;
    return true;
  });

  const counts: Record<string, number> = {
    All: leaveRequests.length,
    Pending: leaveRequests.filter(l => l.status === 'Pending').length,
    Approved: leaveRequests.filter(l => l.status === 'Approved').length,
    Rejected: leaveRequests.filter(l => l.status === 'Rejected').length,
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div />
        <button className={styles.fileBtn}><Plus size={16} /> File Leave</button>
      </div>

      <div className={styles.balanceGrid}>
        {balances.map(b => (
          <div key={b.label} className={styles.balanceCard}>
            <div className={styles.balanceLabel}>{b.label}</div>
            <div className={styles.balanceValue}>
              <span className={styles.balanceNumber}>{b.total - b.used}</span>
              <span className={styles.balanceTotal}>/ {b.total} days</span>
            </div>
            <div className={styles.track}>
              <div className={styles.fill} style={{ width: `${(b.used / b.total) * 100}%`, background: b.color }} />
            </div>
          </div>
        ))}
      </div>

      <div className={styles.filterRow}>
        {statusFilters.map(f => (
          <FilterButton key={f} label={f} count={counts[f]} active={statusFilter === f} onClick={() => setStatusFilter(f)} />
        ))}
      </div>

      <div className={styles.filterRow}>
        {typeFilters.map(f => (
          <FilterButton key={f} label={f} active={typeFilter === f} onClick={() => setTypeFilter(f)} showCheck />
        ))}
      </div>

      <div className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              {['Employee', 'Leave Type', 'Start Date', 'End Date', 'Days', 'Reason', 'Status', ''].map(h => (
                <th key={h} className={styles.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(leave => (
              <tr key={leave.id} className={styles.row}>
                <td className={styles.td}>
                  <div className={styles.person}>
                    <div className={styles.avatar}>{leave.employee.split(' ').map(n => n[0]).join('')}</div>
                    <span className={styles.name}>{leave.employee}</span>
                  </div>
                </td>
                <td className={styles.td}><span className={styles.cellText}>{leave.type}</span></td>
                <td className={styles.td}><span className={styles.cellMuted}>{leave.startDate}</span></td>
                <td className={styles.td}><span className={styles.cellMuted}>{leave.endDate}</span></td>
                <td className={styles.td}><span className={styles.cellTextMedium}>{leave.days}</span></td>
                <td className={styles.td}><span className={styles.reason}>{leave.reason}</span></td>
                <td className={styles.td}><StatusBadge status={leave.status} /></td>
                <td className={styles.td}>
                  {leave.status === 'Pending' && (
                    <div className={styles.actions}>
                      <button className={styles.approve}>Approve</button>
                      <button className={styles.decline}>Decline</button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
