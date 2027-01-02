import { useEffect, useRef, useState } from 'react';
import { Navigate, Routes, Route, useLocation } from 'react-router-dom';
import styles from './App.module.scss';
import { useAuth } from './auth/AuthContext';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import Dashboard from './pages/Dashboard';
import Employees from './pages/Employees';
import Attendance from './pages/Attendance';
import Leave from './pages/Leave';
import Payroll from './pages/Payroll';
import Performance from './pages/Performance';
import Documents from './pages/Documents';
import Settings from './pages/Settings';
import AuditLogs from './pages/AuditLogs';
import Login from './pages/Login';
import SessionCheck from './pages/SessionCheck';

const pageTitles: Record<string, string> = {
  '/': 'Dashboard',
  '/employees': 'Employees',
  '/attendance': 'Attendance',
  '/leave': 'Leave Management',
  '/payroll': 'Payroll',
  '/performance': 'Performance',
  '/documents': 'Documents',
  '/settings': 'Settings',
  '/audit-logs': 'Audit Logs',
};

// Matches $sidebar-min-viewport in src/styles/_tokens.scss.
const SIDEBAR_FITS = '(min-width: 768px)';

export default function App() {
  const { session } = useAuth();

  // Rendered in place of every route, so the requested URL survives signing in.
  if (session.status === 'guest') return <Login />;
  if (session.status !== 'user') return <SessionCheck />;

  return <Shell userName={session.user.name} />;
}

function Shell({ userName }: { userName: string }) {
  const location = useLocation();
  const title = pageTitles[location.pathname] || 'HRMIS';
  // Narrow screens only: wider ones always show the sidebar.
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;

    const menuButton = menuButtonRef.current;
    const close = () => setMenuOpen(false);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    const sidebarFits = window.matchMedia(SIDEBAR_FITS);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('popstate', close); // Browser Back and Forward.
    sidebarFits.addEventListener('change', close);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('popstate', close);
      sidebarFits.removeEventListener('change', close);
      menuButton?.focus();
    };
  }, [menuOpen]);

  return (
    <div className={styles.shell}>
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className={styles.main} inert={menuOpen}>
        <TopBar
          title={title}
          userName={userName}
          menuOpen={menuOpen}
          menuButtonRef={menuButtonRef}
          onOpenMenu={() => setMenuOpen(true)}
        />
        <main className={styles.content}>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/employees" element={<Employees />} />
            <Route path="/attendance" element={<Attendance />} />
            <Route path="/leave" element={<Leave />} />
            <Route path="/payroll" element={<Payroll />} />
            <Route path="/performance" element={<Performance />} />
            <Route path="/documents" element={<Documents />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/audit-logs" element={<AuditLogs />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}
