import { useState } from 'react';
import { Search, Download } from 'lucide-react';
import { auditLogs } from '../data/mockData';
import FilterButton from '../components/FilterButton';
import StatusBadge from '../components/StatusBadge';
import styles from './AuditLogs.module.scss';

const actionFilters = ['All', 'Create', 'Update', 'Delete'];
const moduleFilters = ['All Modules', 'Employee', 'Payroll', 'Leave', 'Performance', 'Settings', 'Document', 'Attendance'];

export default function AuditLogs() {
  const [actionFilter, setActionFilter] = useState('All');
  const [moduleFilter, setModuleFilter] = useState('All Modules');
  const [search, setSearch] = useState('');

  const filtered = auditLogs.filter(log => {
    if (actionFilter !== 'All' && log.action !== actionFilter) return false;
    if (moduleFilter !== 'All Modules' && log.module !== moduleFilter) return false;
    if (search) return log.detail.toLowerCase().includes(search.toLowerCase()) || log.user.toLowerCase().includes(search.toLowerCase());
    return true;
  });

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.search}>
          <Search size={18} />
          <input
            type="text"
            placeholder="Search audit logs..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className={styles.searchInput}
          />
        </div>
        <button className={styles.exportBtn}><Download size={16} /> Export Logs</button>
      </div>

      <div className={styles.filterRow}>
        {actionFilters.map(f => (
          <FilterButton key={f} label={f} active={actionFilter === f} onClick={() => setActionFilter(f)} />
        ))}
      </div>

      <div className={styles.filterRow}>
        {moduleFilters.map(f => (
          <FilterButton key={f} label={f} active={moduleFilter === f} onClick={() => setModuleFilter(f)} showCheck />
        ))}
      </div>

      <div className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              {['Timestamp', 'User', 'Action', 'Module', 'Details', 'IP Address'].map(h => (
                <th key={h} className={styles.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(log => (
              <tr key={log.id} className={styles.row}>
                <td className={styles.td}><span className={styles.mono}>{log.timestamp}</span></td>
                <td className={styles.td}>
                  <div className={styles.person}>
                    <div className={styles.avatar}>{log.user.split(' ').map(n => n[0]).join('').slice(0, 2)}</div>
                    <span className={styles.name}>{log.user}</span>
                  </div>
                </td>
                <td className={styles.td}><StatusBadge status={log.action} /></td>
                <td className={styles.td}><span className={styles.cellText}>{log.module}</span></td>
                <td className={styles.td}><span className={styles.detail}>{log.detail}</span></td>
                <td className={styles.td}><span className={styles.mono}>{log.ip}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
