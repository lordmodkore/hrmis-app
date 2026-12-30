import { useNavigate } from 'react-router-dom';
import { Bell, LogOut, Search } from 'lucide-react';
import styles from './TopBar.module.scss';

export default function TopBar({ title }: { title: string }) {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    navigate('/', { replace: true });
  };

  return (
    <header className={styles.bar}>
      <h1 className={styles.title}>{title}</h1>
      <div className={styles.actions}>
        <div className={styles.search}>
          <Search size={18} />
          <input type="text" placeholder="Search..." className={styles.searchInput} />
        </div>
        <button className={styles.iconButton}>
          <Bell size={20} />
          <span className={styles.dot}></span>
        </button>
        <div className={styles.avatar}>MS</div>
        <button type="button" className={styles.logout} onClick={handleLogout} aria-label="Log out">
          <LogOut size={18} />
          <span>Log out</span>
        </button>
      </div>
    </header>
  );
}
