import { useState } from 'react';
import { Building2, Calendar, Clock, Shield, Bell, Palette } from 'lucide-react';
import styles from './Settings.module.scss';

const tabs = [
  { id: 'company', label: 'Company', icon: Building2 },
  { id: 'payroll', label: 'Payroll', icon: Calendar },
  { id: 'attendance', label: 'Attendance', icon: Clock },
  { id: 'roles', label: 'Roles & Access', icon: Shield },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'appearance', label: 'Appearance', icon: Palette },
];

function SettingRow({ label, description, children }: { label: string; description?: string; children: React.ReactNode }) {
  return (
    <div className={styles.settingRow}>
      <div className={styles.settingText}>
        <div className={styles.settingLabel}>{label}</div>
        {description && <div className={styles.settingDesc}>{description}</div>}
      </div>
      <div className={styles.settingControl}>{children}</div>
    </div>
  );
}

function Toggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button onClick={onChange} className={`${styles.toggle} ${checked ? styles.on : ''}`}>
      <div className={styles.knob} />
    </button>
  );
}

export default function Settings() {
  const [activeTab, setActiveTab] = useState('company');
  const [payFreq, setPayFreq] = useState('semi-monthly');
  const [toggles, setToggles] = useState({ biometric: true, overtime: true, emailNotifs: true, smsNotifs: false, darkMode: false });

  const toggle = (key: keyof typeof toggles) => setToggles(prev => ({ ...prev, [key]: !prev[key] }));

  return (
    <div className={styles.page}>
      <div className={styles.layout}>
        <div className={styles.tabList}>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`${styles.tab} ${activeTab === tab.id ? styles.active : ''}`}
            >
              <tab.icon size={18} />
              {tab.label}
            </button>
          ))}
        </div>

        <div className={styles.content}>
          {activeTab === 'company' && (
            <div>
              <h3 className={styles.sectionTitle}>Company Information</h3>
              <div className={styles.fieldGroup}>
                <div>
                  <label className={styles.label}>Company Name</label>
                  <input defaultValue="TechCorp Philippines Inc." className={styles.input} />
                </div>
                <div className={styles.fieldGrid}>
                  <div>
                    <label className={styles.label}>TIN</label>
                    <input defaultValue="123-456-789-000" className={styles.input} />
                  </div>
                  <div>
                    <label className={styles.label}>SSS Employer No.</label>
                    <input defaultValue="34-1234567-8" className={styles.input} />
                  </div>
                </div>
                <div className={styles.fieldGrid}>
                  <div>
                    <label className={styles.label}>PhilHealth No.</label>
                    <input defaultValue="12-345678901-2" className={styles.input} />
                  </div>
                  <div>
                    <label className={styles.label}>Pag-IBIG No.</label>
                    <input defaultValue="1234-5678-9012" className={styles.input} />
                  </div>
                </div>
                <div>
                  <label className={styles.label}>Address</label>
                  <input defaultValue="BGC, Taguig City, Metro Manila" className={styles.input} />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'payroll' && (
            <div>
              <h3 className={styles.sectionTitle}>Payroll Settings</h3>
              <SettingRow label="Pay Frequency" description="How often payroll is processed">
                <div className={styles.segmented}>
                  {[
                    { label: 'Monthly', value: 'monthly' },
                    { label: 'Semi-Monthly', value: 'semi-monthly' },
                    { label: 'Bi-Weekly', value: 'bi-weekly' },
                  ].map(f => (
                    <button
                      key={f.value}
                      onClick={() => setPayFreq(f.value)}
                      className={`${styles.segment} ${payFreq === f.value ? styles.active : ''}`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </SettingRow>
              <SettingRow label="Auto-compute OT" description="Automatically compute overtime based on attendance logs">
                <Toggle checked={toggles.overtime} onChange={() => toggle('overtime')} />
              </SettingRow>
              <SettingRow label="De Minimis Limit" description="Tax-exempt allowance ceiling per month">
                <input defaultValue="₱10,000.00" className={styles.inputSmall} />
              </SettingRow>
            </div>
          )}

          {activeTab === 'attendance' && (
            <div>
              <h3 className={styles.sectionTitle}>Attendance Settings</h3>
              <SettingRow label="Biometric Integration" description="Sync attendance from biometric devices">
                <Toggle checked={toggles.biometric} onChange={() => toggle('biometric')} />
              </SettingRow>
              <SettingRow label="Work Hours" description="Standard work schedule">
                <div className={styles.timeRow}>
                  <input defaultValue="08:00" type="time" className={styles.timeInput} />
                  <span>to</span>
                  <input defaultValue="17:00" type="time" className={styles.timeInput} />
                </div>
              </SettingRow>
              <SettingRow label="Grace Period" description="Minutes allowed after scheduled time-in">
                <input defaultValue="15" type="number" className={styles.inputNarrow} />
              </SettingRow>
            </div>
          )}

          {activeTab === 'roles' && (
            <div>
              <h3 className={styles.sectionTitle}>Roles & Access Control</h3>
              <div className={styles.roleList}>
                {[
                  { role: 'Super Admin', users: 1, perms: 'Full access to all modules' },
                  { role: 'HR Manager', users: 2, perms: 'Employees, Leave, Attendance, Performance, Documents' },
                  { role: 'Payroll Admin', users: 1, perms: 'Payroll, Employees (read), Attendance (read)' },
                  { role: 'Department Head', users: 5, perms: 'Own team: Attendance, Leave, Performance' },
                  { role: 'Employee', users: 238, perms: 'Self-service: Profile, Leave, Payslip, Documents' },
                ].map(r => (
                  <div key={r.role} className={styles.roleRow}>
                    <div>
                      <div className={styles.roleName}>{r.role}</div>
                      <div className={styles.rolePerms}>{r.perms}</div>
                    </div>
                    <div className={styles.roleRight}>
                      <span className={styles.roleUsers}>{r.users} user{r.users > 1 ? 's' : ''}</span>
                      <button className={styles.editBtn}>Edit</button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div>
              <h3 className={styles.sectionTitle}>Notification Preferences</h3>
              <SettingRow label="Email Notifications" description="Receive notifications via email">
                <Toggle checked={toggles.emailNotifs} onChange={() => toggle('emailNotifs')} />
              </SettingRow>
              <SettingRow label="SMS Notifications" description="Receive notifications via SMS">
                <Toggle checked={toggles.smsNotifs} onChange={() => toggle('smsNotifs')} />
              </SettingRow>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div>
              <h3 className={styles.sectionTitle}>Appearance</h3>
              <SettingRow label="Dark Mode" description="Switch between light and dark theme">
                <Toggle checked={toggles.darkMode} onChange={() => toggle('darkMode')} />
              </SettingRow>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
