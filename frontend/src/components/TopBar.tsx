import type { Ref } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, LogOut, Menu, Search } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import styles from './TopBar.module.scss';

function initials(name: string): string {
  const words = name.trim().split(/\s+/);
  const letters = words.length > 1 ? [words[0], words[words.length - 1]] : words;
  return letters.map(word => Array.from(word)[0] ?? '').join('').toUpperCase();
}

interface TopBarProps {
  title: string;
  userName: string;
  menuOpen: boolean;
  menuButtonRef: Ref<HTMLButtonElement>;
  onOpenMenu: () => void;
}

export default function TopBar({ title, userName, menuOpen, menuButtonRef, onOpenMenu }: TopBarProps) {
  const { signOut } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    signOut();
    navigate('/', { replace: true });
  };

  return (
    <header className={styles.bar}>
      <button
        ref={menuButtonRef}
        type="button"
        className={`${styles.iconButton} ${styles.menuButton}`}
        onClick={onOpenMenu}
        aria-label="Open menu"
        aria-expanded={menuOpen}
        aria-controls="main-menu"
      >
        <Menu size={22} />
      </button>
      <h1 className={styles.title}>{title}</h1>
      <div className={styles.actions}>
        <div className={styles.search}>
          <Search size={18} />
          <input type="text" placeholder="Search..." className={styles.searchInput} />
        </div>
        <button className={`${styles.iconButton} ${styles.bell}`}>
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
