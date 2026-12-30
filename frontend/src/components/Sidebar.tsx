import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, Clock, CalendarDays, Banknote,
  BarChart3, FileText, Settings, Shield, ChevronLeft, ChevronRight, LogOut
} from 'lucide-react';
import { useState } from 'react';
import styles from './Sidebar.module.scss';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/employees', icon: Users, label: 'Employees' },
  { to: '/attendance', icon: Clock, label: 'Attendance' },
  { to: '/leave', icon: CalendarDays, label: 'Leave' },
  { to: '/payroll', icon: Banknote, label: 'Payroll' },
  { to: '/performance', icon: BarChart3, label: 'Performance' },
  { to: '/documents', icon: FileText, label: 'Documents' },
  { to: '/settings', icon: Settings, label: 'Settings' },
  { to: '/audit-logs', icon: Shield, label: 'Audit Logs' },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    navigate('/', { replace: true });
  };

  return (
    <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
      <div className={styles.logo}>
        <div className={styles.mark}>
          <Users size={18} />
        </div>
        {!collapsed && <span className={styles.wordmark}>HRMIS</span>}
      </div>

      <nav className={styles.nav}>
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ''}`}
          >
            <item.icon size={19} />
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      <button type="button" className={styles.logout} onClick={handleLogout} aria-label="Log out">
        <LogOut size={19} />
        {!collapsed && <span>Log out</span>}
      </button>

      <button onClick={() => setCollapsed(!collapsed)} className={styles.toggle}>
        {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
      </button>
    </aside>
  );
}
