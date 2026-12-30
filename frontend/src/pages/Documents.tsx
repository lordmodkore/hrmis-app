import { useState } from 'react';
import { Upload, FileText, FileSpreadsheet, Image, File, Search, FolderOpen } from 'lucide-react';
import FilterButton from '../components/FilterButton';
import styles from './Documents.module.scss';

const documents = [
  { id: 1, name: 'Employee Handbook 2024', type: 'PDF', category: 'Policy', size: '2.4 MB', uploaded: '2024-01-15', uploadedBy: 'Maria Santos' },
  { id: 2, name: 'Q3 Performance Summary', type: 'XLSX', category: 'Report', size: '856 KB', uploaded: '2024-10-05', uploadedBy: 'Luz Mendoza' },
  { id: 3, name: 'Company Logo Assets', type: 'ZIP', category: 'Template', size: '15.2 MB', uploaded: '2024-03-20', uploadedBy: 'Admin' },
  { id: 4, name: 'Leave Policy Update', type: 'DOCX', category: 'Policy', size: '340 KB', uploaded: '2024-08-12', uploadedBy: 'Maria Santos' },
  { id: 5, name: 'SSS Contribution Table 2024', type: 'PDF', category: 'Compliance', size: '120 KB', uploaded: '2024-01-02', uploadedBy: 'Jose Reyes' },
  { id: 6, name: 'Onboarding Checklist', type: 'DOCX', category: 'Template', size: '180 KB', uploaded: '2024-06-30', uploadedBy: 'Rosa Fernandez' },
  { id: 7, name: 'BIR Form 2316 Template', type: 'PDF', category: 'Compliance', size: '95 KB', uploaded: '2024-01-10', uploadedBy: 'Jose Reyes' },
  { id: 8, name: 'Team Photo Nov 2024', type: 'JPG', category: 'Media', size: '4.8 MB', uploaded: '2024-11-01', uploadedBy: 'Miguel Aquino' },
];

const categories = ['All', 'Policy', 'Report', 'Template', 'Compliance', 'Media'];

const typeIcons: Record<string, typeof FileText> = {
  PDF: FileText,
  XLSX: FileSpreadsheet,
  DOCX: FileText,
  JPG: Image,
  ZIP: File,
};

export default function Documents() {
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = documents.filter(d => {
    if (category !== 'All' && d.category !== category) return false;
    if (search) return d.name.toLowerCase().includes(search.toLowerCase());
    return true;
  });

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.search}>
          <Search size={18} />
          <input
            type="text"
            placeholder="Search documents..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className={styles.searchInput}
          />
        </div>
        <button className={styles.uploadBtn}><Upload size={16} /> Upload Document</button>
      </div>

      <div className={styles.filterRow}>
        {categories.map(c => (
          <FilterButton key={c} label={c} active={category === c} onClick={() => setCategory(c)} showCheck />
        ))}
      </div>

      <div className={styles.grid}>
        {filtered.map(doc => {
          const Icon = typeIcons[doc.type] || File;
          return (
            <div key={doc.id} className={styles.docCard}>
              <div className={styles.docIcon}><Icon size={22} /></div>
              <div className={styles.docBody}>
                <div className={styles.docName}>{doc.name}</div>
                <div className={styles.docMeta}>{doc.type} · {doc.size} · {doc.category}</div>
                <div className={styles.docMeta}>Uploaded {doc.uploaded} by {doc.uploadedBy}</div>
              </div>
            </div>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className={styles.empty}>
          <FolderOpen size={40} />
          <div className={styles.emptyText}>No documents match your search</div>
        </div>
      )}
    </div>
  );
}
