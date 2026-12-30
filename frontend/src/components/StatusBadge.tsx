import styles from './StatusBadge.module.scss';

const statusVariant: Record<string, keyof typeof styles> = {
  Active: 'success',
  'On leave': 'warning',
  'On Leave': 'warning',
  Probation: 'info',
  Present: 'success',
  Late: 'warning',
  Absent: 'error',
  Pending: 'warning',
  Approved: 'success',
  Rejected: 'error',
  Complete: 'success',
  'Not Started': 'neutral',
  'In Progress': 'info',
  Create: 'success',
  Update: 'info',
  Delete: 'error',
};

export default function StatusBadge({ status }: { status: string }) {
  const variant = statusVariant[status] || 'neutral';
  return <span className={`${styles.badge} ${styles[variant]}`}>{status}</span>;
}
