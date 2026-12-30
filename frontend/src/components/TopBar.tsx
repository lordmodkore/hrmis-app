import { Bell, Search } from 'lucide-react';
import styles from './TopBar.module.scss';

export default function TopBar({ title }: { title: string }) {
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
      </div>
    </header>
  );
}
