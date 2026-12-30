import { Check } from 'lucide-react';
import styles from './FilterButton.module.scss';

interface FilterButtonProps {
  label: string;
  count?: string | number;
  active: boolean;
  onClick: () => void;
  showCheck?: boolean;
}

export default function FilterButton({ label, count, active, onClick, showCheck = false }: FilterButtonProps) {
  return (
    <button onClick={onClick} className={`${styles.pill} ${active ? styles.active : ''}`}>
      {showCheck && active && <Check size={14} />}
      {label}
      {count !== undefined && <span className={styles.count}>{count}</span>}
    </button>
  );
}
