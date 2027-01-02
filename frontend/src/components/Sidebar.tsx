import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Users, Clock, CalendarDays, Banknote,
  BarChart3, FileText, Settings, Shield, ChevronLeft, ChevronRight, X
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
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

// On narrow screens this is a drawer, shown while `open` is true.
export default function Sidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [collapsed, setCollapsed] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const showLabels = open || !collapsed;

  useEffect(() => {
    if (open) closeButtonRef.current?.focus();
  }, [open]);

  return (
    <>
      {open && <div className={styles.backdrop} onClick={onClose} />}
      <aside
        id="main-menu"
        className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''} ${open ? styles.open : ''}`}
        {...(open && { role: 'dialog', 'aria-modal': true, 'aria-label': 'Main menu' })}
      >
        <div className={styles.logo}>
          <div className={styles.mark}>
            <Users size={18} />
          </div>
          {showLabels && <span className={styles.wordmark}>HRMIS</span>}
          <button
            ref={closeButtonRef}
            type="button"
            className={styles.close}
            onClick={onClose}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <nav className={styles.nav}>
          {navItems.map(item => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={onClose}
              className={({ isActive }) => `${styles.link} ${isActive ? styles.active : ''}`}
            >
              <item.icon size={19} />
              {showLabels && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <button onClick={() => setCollapsed(!collapsed)} className={styles.toggle}>
          {collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </aside>
    </>
  );
}
