import { useNavigate } from 'react-router-dom';
import { Bell, LogOut, Search } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import styles from './TopBar.module.scss';

function initials(name: string): string {
  const words = name.trim().split(/\s+/);
  const letters = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return letters.map(word => Array.from(word)[0] ?? '').join('').toUpperCase();
}

export default function TopBar({ title, userName }: { title: string; userName: string }) {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    signOut();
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
        <div className={styles.avatar} role="img" aria-label={userName} title={userName}>{initials(userName)}</div>
        <button type="button" className={styles.logout} onClick={handleLogout} aria-label="Log out">
          <LogOut size={18} />
          <span>Log out</span>
        </button>
      </div>
    </header>
  );
}
