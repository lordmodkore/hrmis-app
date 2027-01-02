import { useState } from 'react';
import { Download, Play, Calendar } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { TOKEN_KEY, runPayroll, type ApiError } from '../auth/api';
import { payrollSummary, payrollRecords, formatCurrency } from '../data/mockData';
import styles from './Payroll.module.scss';

const summaryCards = [
  { label: 'Total Gross', value: payrollSummary.totalGross, color: '#D97757' },
  { label: 'SSS', value: payrollSummary.sss, color: '#3F7D54' },
  { label: 'PhilHealth', value: payrollSummary.philhealth, color: '#7C5CC4' },
  { label: 'Pag-IBIG', value: payrollSummary.pagibig, color: '#5C7C99' },
  { label: 'Withholding Tax', value: payrollSummary.tax, color: '#B3433A' },
];

export default function Payroll() {
  const { retry } = useAuth();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState({ text: '', isError: false });

  const run = async () => {
    if (busy) return;
    setBusy(true);
    setNotice({ text: '', isError: false });

    try {
      const { records_count: count } = await runPayroll(localStorage.getItem(TOKEN_KEY) ?? '');
      setNotice({ text: `Payroll run for ${count} employee${count === 1 ? '' : 's'}.`, isError: false });
    } catch (error) {
      const { status } = error as ApiError;
      if (status === 401) {
        retry();
        return;
      }
      // The server answers 422 when the current period is already computed.
      setNotice(status === 422
        ? { text: 'Payroll for this period was already run.', isError: false }
        : { text: 'We could not run payroll. Try again.', isError: true });
    }
    setBusy(false);
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.dateChip}>
            <Calendar size={16} />
            {payrollSummary.period}
          </div>
          <span className={styles.employeeCount}>{payrollSummary.employeeCount} employees</span>
        </div>
        <div className={styles.actions}>
          <button className={styles.exportBtn}><Download size={16} /> Export Payslips</button>
          <button type="button" className={styles.runBtn} aria-disabled={busy} onClick={run}>
            <Play size={16} /> Run Payroll
          </button>
        </div>
      </div>

      <p role="status" className={`${styles.notice} ${notice.isError ? styles.noticeError : ''}`}>{notice.text}</p>

      <div className={styles.summaryGrid}>
        {summaryCards.map(s => (
          <div key={s.label} className={styles.summaryCard}>
            <div className={styles.summaryLabel}>{s.label}</div>
            <div className={styles.summaryValue} style={{ color: s.color }}>{formatCurrency(s.value)}</div>
          </div>
        ))}
      </div>

      <div className={styles.netPayCard}>
        <div>
          <div className={styles.netLabel}>Total Net Pay</div>
          <div className={styles.netValue}>{formatCurrency(payrollSummary.totalNet)}</div>
        </div>
        <div className={styles.netRight}>
          <div className={styles.netLabel}>Total Deductions</div>
          <div className={styles.netSubValue}>{formatCurrency(payrollSummary.totalDeductions)}</div>
        </div>
      </div>

      <div className={styles.tableCard}>
        <div className={styles.tableHeader}>
          <h3 className={styles.tableTitle}>Employee Payroll Details</h3>
        </div>
        <div className={styles.tableScroll}>
          <table className={styles.table}>
            <thead>
              <tr>
                {['Employee', 'Basic', 'OT', 'Gross', 'SSS', 'PhilHealth', 'Pag-IBIG', 'Tax', 'Net Pay'].map(h => (
                  <th key={h} className={styles.th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {payrollRecords.map(row => (
                <tr key={row.id} className={styles.row}>
                  <td className={styles.td}>
                    <div className={styles.person}>
                      <div className={styles.avatar}>{row.employee.split(' ').map(n => n[0]).join('')}</div>
                      <span className={styles.name}>{row.employee}</span>
                    </div>
                  </td>
                  <td className={styles.td}><span className={styles.cellText}>{formatCurrency(row.basic)}</span></td>
                  <td className={styles.td}><span className={styles.cellText}>{formatCurrency(row.overtime)}</span></td>
                  <td className={styles.td}><span className={styles.cellBold}>{formatCurrency(row.gross)}</span></td>
                  <td className={styles.td}><span className={styles.deduction}>{formatCurrency(row.sss)}</span></td>
                  <td className={styles.td}><span className={styles.deduction}>{formatCurrency(row.philhealth)}</span></td>
                  <td className={styles.td}><span className={styles.deduction}>{formatCurrency(row.pagibig)}</span></td>
                  <td className={styles.td}><span className={styles.deduction}>{formatCurrency(row.tax)}</span></td>
                  <td className={styles.td}><span className={styles.net}>{formatCurrency(row.net)}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
