import { useState } from 'react';
import { Star } from 'lucide-react';
import { performanceReviews, departments } from '../data/mockData';
import FilterButton from '../components/FilterButton';
import StatusBadge from '../components/StatusBadge';
import styles from './Performance.module.scss';

const statusFilters = ['All', 'Complete', 'Pending', 'Not Started'];

function RatingStars({ rating }: { rating: number }) {
  if (rating === 0) return <span className={styles.noRating}>—</span>;
  return (
    <div className={styles.stars}>
      {[1, 2, 3, 4, 5].map(i => (
        <Star key={i} size={14} fill={i <= Math.round(rating) ? '#B8860B' : 'none'} stroke={i <= Math.round(rating) ? '#B8860B' : '#E2DBCC'} />
      ))}
      <span className={styles.ratingValue}>{rating.toFixed(1)}</span>
    </div>
  );
}

export default function Performance() {
  const [statusFilter, setStatusFilter] = useState('All');
  const [deptFilter, setDeptFilter] = useState('All');

  const filtered = performanceReviews.filter(r => {
    if (statusFilter !== 'All' && r.status !== statusFilter) return false;
    if (deptFilter !== 'All' && r.department !== deptFilter) return false;
    return true;
  });

  const counts: Record<string, number> = {
    All: performanceReviews.length,
    Complete: performanceReviews.filter(r => r.status === 'Complete').length,
    Pending: performanceReviews.filter(r => r.status === 'Pending').length,
    'Not Started': performanceReviews.filter(r => r.status === 'Not Started').length,
  };

  const avgRating = performanceReviews.filter(r => r.rating > 0).reduce((a, r) => a + r.rating, 0) / performanceReviews.filter(r => r.rating > 0).length;

  return (
    <div className={styles.page}>
      <div className={styles.summaryGrid}>
        <div className={styles.summaryCard}>
          <div className={styles.summaryLabel}>Average Rating</div>
          <div className={styles.summaryValue}>{avgRating.toFixed(1)}</div>
          <RatingStars rating={avgRating} />
        </div>
        <div className={styles.summaryCard}>
          <div className={styles.summaryLabel}>Reviews Complete</div>
          <div className={`${styles.summaryValue} ${styles.success}`}>{counts.Complete}/{performanceReviews.length}</div>
          <div className={styles.track}>
            <div className={styles.fill} style={{ width: `${(counts.Complete / performanceReviews.length) * 100}%` }} />
          </div>
        </div>
        <div className={styles.summaryCard}>
          <div className={styles.summaryLabel}>Pending Reviews</div>
          <div className={`${styles.summaryValue} ${styles.warning}`}>{counts.Pending + counts['Not Started']}</div>
          <div className={styles.summaryMeta}>{counts.Pending} in progress, {counts['Not Started']} not started</div>
        </div>
      </div>

      <div className={styles.filterRow}>
        {statusFilters.map(f => (
          <FilterButton key={f} label={f} count={counts[f]} active={statusFilter === f} onClick={() => setStatusFilter(f)} />
        ))}
      </div>
      <div className={styles.filterRow}>
        {departments.map(d => (
          <FilterButton key={d} label={d} active={deptFilter === d} onClick={() => setDeptFilter(d)} showCheck />
        ))}
      </div>

      <div className={styles.tableCard}>
        <table className={styles.table}>
          <thead>
            <tr>
              {['Employee', 'Department', 'Rating', 'Status', 'Reviewer'].map(h => (
                <th key={h} className={styles.th}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(r => (
              <tr key={r.id} className={styles.row}>
                <td className={styles.td}>
                  <div className={styles.person}>
                    <div className={styles.avatar}>{r.employee.split(' ').map(n => n[0]).join('')}</div>
                    <span className={styles.name}>{r.employee}</span>
                  </div>
                </td>
                <td className={styles.td}><span className={styles.cellText}>{r.department}</span></td>
                <td className={styles.td}><RatingStars rating={r.rating} /></td>
                <td className={styles.td}><StatusBadge status={r.status} /></td>
                <td className={styles.td}><span className={styles.cellMuted}>{r.reviewer}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
