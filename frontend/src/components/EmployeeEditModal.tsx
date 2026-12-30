import { useState } from 'react';
import { X } from 'lucide-react';
import type { Employee } from '../data/mockData';
import { departments } from '../data/mockData';
import styles from './EmployeeEditModal.module.scss';

const statuses = ['Active', 'On leave', 'Probation'];

export default function EmployeeEditModal({
  employee,
  onClose,
  onSave,
}: {
  employee: Employee;
  onClose: () => void;
  onSave: (updated: Employee) => void;
}) {
  const [form, setForm] = useState<Employee>(employee);

  const set = <K extends keyof Employee>(key: K, value: Employee[K]) =>
    setForm(prev => ({ ...prev, [key]: value }));

  return (
    <div className={styles.backdrop} onClick={onClose}>
      <div className={styles.panel} onClick={e => e.stopPropagation()}>
        <div className={styles.header}>
          <h2 className={styles.title}>Edit Employee</h2>
          <button className={styles.closeBtn} onClick={onClose}><X size={18} /></button>
        </div>

        <div className={styles.body}>
          <div className={styles.section}>
            <div className={styles.sectionLabel}>Personal Information</div>
            <div className={styles.grid2}>
              <div className={styles.field}>
                <label className={styles.label}>First Name</label>
                <input className={styles.input} value={form.firstName} onChange={e => set('firstName', e.target.value)} />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Last Name</label>
                <input className={styles.input} value={form.lastName} onChange={e => set('lastName', e.target.value)} />
              </div>
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Email</label>
              <input className={styles.input} value={form.email} onChange={e => set('email', e.target.value)} />
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionLabel}>Employment</div>
            <div className={styles.grid2}>
              <div className={styles.field}>
                <label className={styles.label}>Department</label>
                <select className={styles.select} value={form.department} onChange={e => set('department', e.target.value)}>
                  {departments.filter(d => d !== 'All').map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Position</label>
                <input className={styles.input} value={form.position} onChange={e => set('position', e.target.value)} />
              </div>
            </div>
            <div className={styles.grid2}>
              <div className={styles.field}>
                <label className={styles.label}>Status</label>
                <select className={styles.select} value={form.status} onChange={e => set('status', e.target.value)}>
                  {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Date Hired</label>
                <input type="date" className={styles.input} value={form.dateHired} onChange={e => set('dateHired', e.target.value)} />
              </div>
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionLabel}>Tax &amp; Government IDs</div>
            <div className={styles.grid2}>
              <div className={styles.field}>
                <label className={styles.label}>TIN</label>
                <input className={styles.input} value={form.tin} onChange={e => set('tin', e.target.value)} placeholder="000-000-000-000" />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>SSS No.</label>
                <input className={styles.input} value={form.sssNo} onChange={e => set('sssNo', e.target.value)} placeholder="00-0000000-0" />
              </div>
            </div>
            <div className={styles.grid2}>
              <div className={styles.field}>
                <label className={styles.label}>PhilHealth No.</label>
                <input className={styles.input} value={form.philhealthNo} onChange={e => set('philhealthNo', e.target.value)} placeholder="00-000000000-0" />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Pag-IBIG No.</label>
                <input className={styles.input} value={form.pagibigNo} onChange={e => set('pagibigNo', e.target.value)} placeholder="0000-0000-0000" />
              </div>
            </div>
          </div>
        </div>

        <div className={styles.footer}>
          <button className={styles.cancelBtn} onClick={onClose}>Cancel</button>
          <button className={styles.saveBtn} onClick={() => onSave(form)}>Save Changes</button>
        </div>
      </div>
    </div>
  );
}
