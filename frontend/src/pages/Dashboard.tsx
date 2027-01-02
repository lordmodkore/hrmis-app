import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, UserPlus } from 'lucide-react';
import { BarChart, Bar, LabelList, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useAuth } from '../auth/AuthContext';
import {
  TOKEN_KEY, approveLeave, fetchDashboard, rejectLeave,
  type ApiError, type DashboardData, type PendingLeave,
} from '../auth/api';
import styles from './Dashboard.module.scss';

const attendanceStatuses = [
  { key: 'present', label: 'Present', tone: 'present' },
  { key: 'late', label: 'Late', tone: 'late' },
  { key: 'on_leave', label: 'On leave', tone: 'leave' },
  { key: 'absent', label: 'Absent', tone: 'absent' },
] as const;

const dateFormat = new Intl.DateTimeFormat('en-PH', { month: 'short', day: 'numeric', year: 'numeric' });
const monthFormat = new Intl.DateTimeFormat('en-PH', { month: 'short' });
const numberFormat = new Intl.NumberFormat('en-PH');

const parseDate = (date: string) => new Date(`${date}T00:00:00`);

const storedToken = () => localStorage.getItem(TOKEN_KEY) ?? '';

export default function Dashboard() {
  const { retry } = useAuth();
  const [data, setData] = useState<DashboardData | null>(null);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [notice, setNotice] = useState({ text: '', isError: false });
  const approvalTitleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetchDashboard(storedToken(), controller.signal).then(
      fresh => {
        if (!controller.signal.aborted) setData(fresh);
      },
      (error: ApiError) => {
        if (controller.signal.aborted) return;
        if (error.status === 401) retry();
        else setFailed(true);
      },
    );

    return () => controller.abort();
  }, [attempt, retry]);

  const reload = () => {
    setFailed(false);
    setAttempt(current => current + 1);
  };

  if (!data) {
    return (
      <div className={styles.page}>
        {failed ? (
          <div className={styles.state}>
            <p role="alert">We could not load the dashboard. Check your connection, then try again.</p>
            <button type="button" className={styles.retry} onClick={reload}>Try again</button>
          </div>
        ) : (
          <p role="status" className={styles.state}>Loading the dashboard…</p>
        )}
      </div>
    );
  }

  const { stats, attendance_today: attendance, pending_leave_requests: pendingLeaves } = data;
  const today = new Date().toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const attendanceTotal = attendanceStatuses.reduce((sum, { key }) => sum + attendance[key], 0);
  const departments = [...data.department_distribution].sort((a, b) => b.count - a.count);
  const largestDepartment = departments[0]?.count ?? 0;
  const hasHeadcount = data.monthly_headcount.some(({ count }) => count > 0);

  const summary = [
    { label: 'Employees', value: numberFormat.format(stats.total_employees), to: '/employees' },
    { label: 'New this month', value: numberFormat.format(stats.new_hires_this_month), to: '/employees' },
    { label: 'Attendance rate', value: `${stats.attendance_rate}%`, to: '/attendance' },
    { label: 'On leave today', value: numberFormat.format(stats.on_leave_today), to: '/leave' },
  ];

  const decide = async (leave: PendingLeave, decision: 'approved' | 'declined') => {
    if (busyId !== null) return;
    setBusyId(leave.id);
    setNotice({ text: '', isError: false });

    let text = `Leave request for ${leave.employee} ${decision}.`;
    try {
      await (decision === 'approved' ? approveLeave : rejectLeave)(storedToken(), leave.id);
    } catch (error) {
      const { status } = error as ApiError;
      if (status === 401) {
        retry();
        return;
      }
      if (status !== 422) {
        setBusyId(null);
        setNotice({ text: `We could not update the leave request for ${leave.employee}. Try again.`, isError: true });
        return;
      }
      // The server answers 422 when the request is no longer pending.
      text = `The leave request for ${leave.employee} was already handled.`;
    }

    setBusyId(null);
    setNotice({ text, isError: false });
    setData(current => current && {
      ...current,
      stats: { ...current.stats, pending_leaves: Math.max(0, current.stats.pending_leaves - 1) },
      pending_leave_requests: current.pending_leave_requests.filter(({ id }) => id !== leave.id),
    });
    approvalTitleRef.current?.focus();
    // More are waiting than the list shows, so fetch the next one.
    if (stats.pending_leaves > pendingLeaves.length) reload();
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <p className={styles.today}>{today}</p>
        <Link to="/employees" className={styles.headerAction}><UserPlus size={16} /> Add employee</Link>
      </div>

      <div className={styles.layout}>
        <div className={styles.main}>
          <section className={styles.approval} aria-labelledby="approval-title">
            <div className={styles.panelHeader}>
              <div>
                <h2 id="approval-title" ref={approvalTitleRef} tabIndex={-1} className={styles.approvalTitle}>
                  Needs your approval
                </h2>
                <p className={styles.meta}>
                  {numberFormat.format(stats.pending_leaves)} leave request{stats.pending_leaves === 1 ? '' : 's'} waiting
                </p>
              </div>
              <Link to="/leave" className={styles.textLink}>View all leave</Link>
            </div>

            <p role="status" className={`${styles.notice} ${notice.isError ? styles.noticeError : ''}`}>{notice.text}</p>

            {stats.pending_leaves === 0 && (
              <div className={styles.caughtUp}>
                <CalendarCheck size={24} />
                <span>No pending leave requests</span>
              </div>
            )}
            {pendingLeaves.length > 0 && (
              <ul className={styles.requests}>
                {pendingLeaves.map(leave => {
                  const start = parseDate(leave.start_date);
                  return (
                    <li key={leave.id} className={styles.request}>
                      <div className={styles.dateTile} aria-hidden="true">
                        <span className={styles.tileMonth}>{monthFormat.format(start)}</span>
                        <span className={styles.tileDay}>{start.getDate()}</span>
                      </div>
                      <div className={styles.requestText}>
                        <p className={styles.name}>{leave.employee}</p>
                        <p className={styles.meta}>{leave.leave_type} · {leave.days} day{leave.days > 1 ? 's' : ''}</p>
                        <p className={styles.meta}>{dateFormat.formatRange(start, parseDate(leave.end_date))}</p>
                      </div>
                      <div className={styles.actions}>
                        <button
                          type="button"
                          className={styles.approve}
                          aria-label={`Approve leave for ${leave.employee}`}
                          aria-disabled={busyId !== null}
                          onClick={() => decide(leave, 'approved')}
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          className={styles.decline}
                          aria-label={`Decline leave for ${leave.employee}`}
                          aria-disabled={busyId !== null}
                          onClick={() => decide(leave, 'declined')}
                        >
                          Decline
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <div className={styles.band}>
            {summary.map(item => (
              <Link key={item.label} to={item.to} className={styles.bandItem}>
                <span className={styles.bandValue}>{item.value}</span>
                <span className={styles.bandLabel}>{item.label}</span>
              </Link>
            ))}
          </div>

          <section className={styles.panel} aria-labelledby="headcount-title">
            <h2 id="headcount-title" className={styles.panelTitle}>Headcount, last 6 months</h2>
            {hasHeadcount ? (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={data.monthly_headcount} margin={{ top: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#ECE6D9" vertical={false} />
                  <XAxis
                    dataKey="month"
                    tickFormatter={(month: string) => month.slice(0, 3)}
                    tick={{ fontSize: 12, fill: '#746D61' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis width={32} allowDecimals={false} tick={{ fontSize: 12, fill: '#746D61' }} axisLine={false} tickLine={false} domain={[0, 'auto']} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #ECE6D9', fontSize: 13 }} />
                  <Bar dataKey="count" name="Employees" fill="#241F1A" radius={[4, 4, 0, 0]} maxBarSize={44}>
                    <LabelList dataKey="count" position="top" fontSize={12} fill="#241F1A" />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className={styles.empty}>No employees on record yet</p>
            )}
          </section>
        </div>

        <div className={styles.rail}>
          <section className={styles.panel} aria-labelledby="attendance-title">
            <div className={styles.panelHeader}>
              <h2 id="attendance-title" className={styles.panelTitle}>Attendance today</h2>
              <Link to="/attendance" className={styles.textLink}>View</Link>
            </div>
            {attendanceTotal > 0 ? (
              <>
                <div className={styles.segmentBar} aria-hidden="true">
                  {attendanceStatuses.filter(({ key }) => attendance[key] > 0).map(({ key, tone }) => (
                    <div key={key} className={styles[tone]} style={{ flex: attendance[key] }} />
                  ))}
                </div>
                <ul className={styles.counts}>
                  {attendanceStatuses.map(({ key, label, tone }) => (
                    <li key={key} className={styles.countRow}>
                      <span className={`${styles.dot} ${styles[tone]}`} />
                      <span className={styles.countLabel}>{label}</span>
                      <span className={styles.countValue}>{numberFormat.format(attendance[key])}</span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className={styles.empty}>No attendance to show yet</p>
            )}
          </section>

          <section className={styles.panel} aria-labelledby="departments-title">
            <h2 id="departments-title" className={styles.panelTitle}>Departments</h2>
            {departments.length > 0 ? (
              <ul className={styles.departments}>
                {departments.map(({ department, count }) => (
                  <li key={department}>
                    <div className={styles.departmentRow}>
                      <span>{department}</span>
                      <span className={styles.countValue}>{numberFormat.format(count)}</span>
                    </div>
                    <div className={styles.track} aria-hidden="true">
                      <div className={styles.fill} style={{ width: `${(count / largestDepartment) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.empty}>No active employees yet</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
