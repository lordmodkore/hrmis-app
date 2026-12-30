import { Users, UserCheck, CalendarOff, Clock, Briefcase, UserPlus, TrendingUp, Timer } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { dashboardStats, monthlyHeadcount, departmentDistribution, leaveRequests, formatNumber } from '../data/mockData';
import StatusBadge from '../components/StatusBadge';
import styles from './Dashboard.module.scss';

const statCards = [
  { label: 'Total Employees', value: dashboardStats.totalEmployees, icon: Users, variant: 'rust' },
  { label: 'Active Today', value: dashboardStats.activeToday, icon: UserCheck, variant: 'success' },
  { label: 'On Leave', value: dashboardStats.onLeave, icon: CalendarOff, variant: 'slate' },
  { label: 'Pending Leaves', value: dashboardStats.pendingLeaves, icon: Clock, variant: 'gold' },
  { label: 'Open Positions', value: dashboardStats.openPositions, icon: Briefcase, variant: 'purple' },
  { label: 'New Hires (Month)', value: dashboardStats.newHires, icon: UserPlus, variant: 'rust' },
  { label: 'Attendance Rate', value: `${dashboardStats.attendanceRate}%`, icon: TrendingUp, variant: 'success' },
  { label: 'OT Hours (Month)', value: dashboardStats.overtimeHours, icon: Timer, variant: 'slate' },
] as const;

export default function Dashboard() {
  return (
    <div className={styles.page}>
      <div className={styles.kpiGrid}>
        {statCards.map(card => (
          <div key={card.label} className={styles.kpiCard}>
            <div className={`${styles.kpiIcon} ${styles[card.variant]}`}>
              <card.icon size={22} />
            </div>
            <div>
              <div className={styles.kpiLabel}>{card.label}</div>
              <div className={styles.kpiValue}>{typeof card.value === 'number' ? formatNumber(card.value) : card.value}</div>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.chartsRow}>
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Monthly Headcount</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyHeadcount}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ECE6D9" />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#746D61' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: '#746D61' }} axisLine={false} tickLine={false} domain={[220, 'auto']} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #ECE6D9', fontSize: 13 }} />
              <Bar dataKey="count" fill="#D97757" radius={[6, 6, 0, 0]} barSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Department Distribution</h3>
          <div className={styles.donutRow}>
            <ResponsiveContainer width={180} height={180}>
              <PieChart>
                <Pie data={departmentDistribution} dataKey="count" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={80} strokeWidth={2}>
                  {departmentDistribution.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #ECE6D9', fontSize: 13 }} />
              </PieChart>
            </ResponsiveContainer>
            <div className={styles.legend}>
              {departmentDistribution.map(d => (
                <div key={d.name} className={styles.legendRow}>
                  <div className={styles.legendLabel}>
                    <div className={styles.dot} style={{ background: d.color }} />
                    <span>{d.name}</span>
                  </div>
                  <span className={styles.legendCount}>{d.count}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className={styles.listCard}>
        <div className={styles.listHeader}>
          <h3 className={styles.listTitle}>Pending Leave Requests</h3>
          <span className={styles.viewAll}>View all</span>
        </div>
        <div className={styles.listBody}>
          {leaveRequests.filter(l => l.status === 'Pending').map(leave => (
            <div key={leave.id} className={styles.row}>
              <div className={styles.person}>
                <div className={styles.avatar}>{leave.employee.split(' ').map(n => n[0]).join('')}</div>
                <div>
                  <div className={styles.name}>{leave.employee}</div>
                  <div className={styles.meta}>{leave.type} · {leave.days} day{leave.days > 1 ? 's' : ''}</div>
                </div>
              </div>
              <div className={styles.rowRight}>
                <span className={styles.date}>{leave.startDate}</span>
                <StatusBadge status={leave.status} />
                <div className={styles.actions}>
                  <button className={styles.approve}>Approve</button>
                  <button className={styles.decline}>Decline</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
