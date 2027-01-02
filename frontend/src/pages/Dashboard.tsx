import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, CalendarOff, CalendarCheck, Clock, Briefcase, UserPlus, TrendingUp, Timer } from 'lucide-react';
import { BarChart, Bar, LabelList, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { dashboardStats, monthlyHeadcount, departmentDistribution, leaveRequests, attendanceToday, formatNumber } from '../data/mockData';
import StatusBadge from '../components/StatusBadge';
import styles from './Dashboard.module.scss';

const secondaryStats = [
  { label: 'Open Positions', value: dashboardStats.openPositions, icon: Briefcase },
  { label: 'New Hires (Month)', value: dashboardStats.newHires, icon: UserPlus },
  { label: 'OT Hours (Month)', value: dashboardStats.overtimeHours, icon: Timer },
];

const attendanceBreakdown = [
  { status: 'Present', tone: 'present' },
  { status: 'Late', tone: 'late' },
  { status: 'On Leave', tone: 'leave' },
  { status: 'Absent', tone: 'absent' },
].map(item => ({ ...item, count: attendanceToday.filter(a => a.status === item.status).length }));

const departmentTotal = departmentDistribution.reduce((sum, d) => sum + d.count, 0);

const dateFormat = new Intl.DateTimeFormat('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });

const formatPercent = (part: number, total: number) => `${((part / total) * 100).toFixed(1)}%`;

const formatDateRange = (start: string, end: string) =>
  dateFormat.formatRange(new Date(`${start}T00:00:00`), new Date(`${end}T00:00:00`));

export default function Dashboard() {
  const [pendingLeaves, setPendingLeaves] = useState(() => leaveRequests.filter(l => l.status === 'Pending'));
  const [leaveMessage, setLeaveMessage] = useState('');
  const leaveTitleRef = useRef<HTMLHeadingElement>(null);

  const today = new Date().toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  const headlineCards = [
    {
      label: 'Total Employees',
      value: formatNumber(dashboardStats.totalEmployees),
      context: `+${dashboardStats.newHires} new hires this month`,
      to: '/employees',
      icon: Users,
      variant: 'rust',
    },
    {
      label: 'Attendance Rate',
      value: `${dashboardStats.attendanceRate}%`,
      context: `${formatNumber(dashboardStats.activeToday)} active today`,
      to: '/attendance',
      icon: TrendingUp,
      variant: 'success',
    },
    {
      label: 'On Leave',
      value: formatNumber(dashboardStats.onLeave),
      context: `${formatPercent(dashboardStats.onLeave, dashboardStats.totalEmployees)} of workforce`,
      to: '/leave',
      icon: CalendarOff,
      variant: 'slate',
    },
    {
      label: 'Pending Leaves',
      value: formatNumber(pendingLeaves.length),
      context: pendingLeaves.length > 0 ? 'Awaiting approval' : 'All caught up',
      to: '/leave',
      icon: Clock,
      variant: 'gold',
    },
  ];

  const resolveLeave = (id: number, employee: string, decision: 'approved' | 'declined') => {
    setPendingLeaves(current => current.filter(l => l.id !== id));
    setLeaveMessage(`Leave request for ${employee} ${decision}.`);
    leaveTitleRef.current?.focus();
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h2 className={styles.heading}>Workforce overview</h2>
          <p className={styles.today}>{today}</p>
        </div>
        <div className={styles.quickActions}>
          <Link to="/leave" className={styles.secondaryAction}><CalendarCheck size={16} /> Review leave</Link>
          <Link to="/employees" className={styles.primaryAction}><UserPlus size={16} /> Add employee</Link>
        </div>
      </div>

      <div className={styles.kpiGrid}>
        {headlineCards.map(card => (
          <Link key={card.label} to={card.to} className={styles.kpiCard}>
            <div className={`${styles.kpiIcon} ${styles[card.variant]}`}>
              <card.icon size={22} />
            </div>
            <div>
              <div className={styles.kpiLabel}>{card.label}</div>
              <div className={styles.kpiValue}>{card.value}</div>
              <div className={styles.kpiContext}>{card.context}</div>
            </div>
          </Link>
        ))}
      </div>

      <div className={styles.statStrip}>
        {secondaryStats.map(stat => (
          <div key={stat.label} className={styles.stat}>
            <stat.icon size={16} />
            <span className={styles.statLabel}>{stat.label}</span>
            <span className={styles.statValue}>{formatNumber(stat.value)}</span>
          </div>
        ))}
      </div>

      <div className={styles.attendanceCard}>
        <div className={styles.cardHeader}>
          <div>
            <h3 className={styles.listTitle}>Today's attendance</h3>
            <p className={styles.meta}>Based on {attendanceToday.length} attendance records</p>
          </div>
          <Link to="/attendance" className={styles.viewAll}>View attendance</Link>
        </div>
        <div className={styles.segmentBar} aria-hidden="true">
          {attendanceBreakdown.filter(item => item.count > 0).map(item => (
            <div key={item.status} className={`${styles.segment} ${styles[item.tone]}`} style={{ flexGrow: item.count }}>
              <span className={styles.segmentLabel}>{item.status}</span>
            </div>
          ))}
        </div>
        <ul className={styles.attendanceCounts}>
          {attendanceBreakdown.map(item => (
            <li key={item.status} className={styles.attendanceItem}>
              <span className={styles.legendLabel}>
                <span className={`${styles.dot} ${styles[item.tone]}`} />
                {item.status}
              </span>
              <span>
                <span className={styles.attendanceValue}>{item.count}</span>{' '}
                <span className={styles.meta}>{formatPercent(item.count, attendanceToday.length)}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className={styles.chartsRow}>
        <div className={styles.chartCard}>
          <h3 className={styles.chartTitle}>Monthly Headcount</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyHeadcount} margin={{ top: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ECE6D9" vertical={false} />
              <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#746D61' }} axisLine={false} tickLine={false} />
              <YAxis width={40} tick={{ fontSize: 12, fill: '#746D61' }} axisLine={false} tickLine={false} domain={[0, 'auto']} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #ECE6D9', fontSize: 13 }} />
              <Bar dataKey="count" name="Employees" fill="#D97757" radius={[6, 6, 0, 0]} maxBarSize={36}>
                <LabelList dataKey="count" position="top" fontSize={12} fill="#241F1A" />
              </Bar>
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
                  <span className={styles.legendCount}>
                    {d.count} <span className={styles.legendShare}>{formatPercent(d.count, departmentTotal)}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className={styles.listCard}>
        <div className={styles.listHeader}>
          <h3 ref={leaveTitleRef} tabIndex={-1} className={styles.listTitle}>Pending Leave Requests</h3>
          <Link to="/leave" className={styles.viewAll}>View all</Link>
        </div>
        <div className={styles.listMessage} role="status">{leaveMessage}</div>
        <div className={styles.listBody}>
          {pendingLeaves.length === 0 && (
            <div className={styles.empty}>
              <CalendarCheck size={24} />
              <span>No pending leave requests</span>
            </div>
          )}
          {pendingLeaves.map(leave => (
            <div key={leave.id} className={styles.row}>
              <div className={styles.person}>
                <div className={styles.avatar}>{leave.employee.split(' ').map(n => n[0]).join('')}</div>
                <div>
                  <div className={styles.name}>{leave.employee}</div>
                  <div className={styles.meta}>{leave.type} · {leave.days} day{leave.days > 1 ? 's' : ''}</div>
                </div>
              </div>
              <div className={styles.rowRight}>
                <span className={styles.date}>{formatDateRange(leave.startDate, leave.endDate)}</span>
                <StatusBadge status={leave.status} />
                <div className={styles.actions}>
                  <button
                    type="button"
                    className={styles.approve}
                    aria-label={`Approve leave for ${leave.employee}`}
                    onClick={() => resolveLeave(leave.id, leave.employee, 'approved')}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    className={styles.decline}
                    aria-label={`Decline leave for ${leave.employee}`}
                    onClick={() => resolveLeave(leave.id, leave.employee, 'declined')}
                  >
                    Decline
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
