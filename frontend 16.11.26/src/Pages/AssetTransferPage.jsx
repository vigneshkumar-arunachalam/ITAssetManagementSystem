import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

const emptyForm = {
  assetId: '',
  assetName: '',
  transferDate: '',
  transferType: 'Drop',
  sourceDepartment: '',
  targetDepartment: '',
  sourceLocation: '',
  targetLocation: '',
  currentCustodian: '',
  newCustodian: '',
  conditionReport: '',
};

export default function AssetTransferPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const selectedAssetIds = (new URLSearchParams(location.search).get('selected') || '')
    .split(',')
    .filter(Boolean);

  const [records, setRecords] = useState(() => {
    if (selectedAssetIds.length === 0) return [];

    return selectedAssetIds.map((assetId, index) => ({
      id: `${assetId}-${index}`,
      assetId,
      assetName: 'Transfer Asset',
      transferDate: '',
      transferType: 'Drop',
      sourceDepartment: '',
      targetDepartment: '',
      sourceLocation: '',
      targetLocation: '',
      currentCustodian: '',
      newCustodian: '',
      conditionReport: '',
    }));
  });

  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({ ...emptyForm, assetId: selectedAssetIds[0] || '' });

  useEffect(() => {
    if (selectedAssetIds.length > 0) {
      setFormData((prev) => ({ ...prev, assetId: selectedAssetIds[0] || prev.assetId }));
    }
  }, [selectedAssetIds]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSave = () => {
    const nextRecord = {
      id: `${formData.assetId || 'new'}-${Date.now()}`,
      ...formData,
    };

    if (!formData.assetId) return;

    setRecords((prev) => [nextRecord, ...prev]);
    setFormData({ ...emptyForm, assetId: selectedAssetIds[0] || '' });
    setShowAddForm(false);
  };

  const handleDelete = (id) => {
    setRecords((prev) => prev.filter((record) => record.id !== id));
  };

  const goBackToAssetList = () => {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }

    navigate('/assetdetails');
  };

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>Asset Transfer</h1>
        </div>
      </header>

      {!showAddForm && (
        <section style={styles.card}>
          <div style={styles.tableHeader}>
            <h2 style={styles.sectionTitle}>Asset Transfer List</h2>
            <div style={styles.topActions}>
              <button style={styles.addButton} onClick={() => setShowAddForm(true)}>
                + Add Asset Transfer
              </button>
              <button style={styles.backButton} onClick={goBackToAssetList}>
                Back to Asset List
              </button>
            </div>
          </div>

          <div style={styles.tableWrapper}>
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Asset ID</th>
                  <th style={styles.th}>Asset Name</th>
                  <th style={styles.th}>Transfer Date</th>
                  <th style={styles.th}>Transfer Type</th>
                  <th style={styles.th}>Source Department</th>
                  <th style={styles.th}>Target Department</th>
                  <th style={styles.th}>Action</th>
                </tr>
              </thead>
              <tbody>
                {records.length > 0 ? (
                  records.map((record) => (
                    <tr key={record.id}>
                      <td style={styles.td}>{record.assetId}</td>
                      <td style={styles.td}>{record.assetName || '-'}</td>
                      <td style={styles.td}>{record.transferDate || '-'}</td>
                      <td style={styles.td}>{record.transferType || '-'}</td>
                      <td style={styles.td}>{record.sourceDepartment || '-'}</td>
                      <td style={styles.td}>{record.targetDepartment || '-'}</td>
                      <td style={styles.td}>
                        <div style={styles.inlineActions}>
                          <button title="Edit transfer record" style={styles.actionButton} onClick={() => {
                            setFormData(record);
                            setShowAddForm(true);
                          }}>
                            ✏️
                          </button>
                          <button title="Delete transfer record" style={{ ...styles.actionButton, ...styles.deleteButton }} onClick={() => handleDelete(record.id)}>
                            🗑️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" style={styles.emptyRow}>No transfer records found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {showAddForm && (
        <section style={styles.formCard}>
          <div style={styles.formHeader}>
            <h2 style={styles.sectionTitle}>Add Asset Transfer</h2>
            <button style={styles.closeButton} onClick={() => setShowAddForm(false)}>Close</button>
          </div>
          <div style={styles.formGrid}>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Asset ID</label>
              <input style={styles.input} name="assetId" value={formData.assetId} onChange={handleChange} />
            </div>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Asset Name</label>
              <input style={styles.input} name="assetName" value={formData.assetName} onChange={handleChange} />
            </div>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Transfer Date</label>
              <input type="date" style={styles.input} name="transferDate" value={formData.transferDate} onChange={handleChange} />
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Transfer Type</label>
              <select style={styles.input} name="transferType" value={formData.transferType} onChange={handleChange}>
                <option value="Drop">Drop</option>
                <option value="Transfer">Transfer</option>
                <option value="Swap">Swap</option>
              </select>
            </div>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Source Department</label>
              <input style={styles.input} name="sourceDepartment" value={formData.sourceDepartment} onChange={handleChange} />
            </div>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Target Department</label>
              <input style={styles.input} name="targetDepartment" value={formData.targetDepartment} onChange={handleChange} />
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>Source Location</label>
              <input style={styles.input} name="sourceLocation" value={formData.sourceLocation} onChange={handleChange} />
            </div>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Target Location</label>
              <input style={styles.input} name="targetLocation" value={formData.targetLocation} onChange={handleChange} />
            </div>
            <div style={styles.fieldGroup}>
              <label style={styles.label}>Current Custodian</label>
              <input style={styles.input} name="currentCustodian" value={formData.currentCustodian} onChange={handleChange} />
            </div>

            <div style={styles.fieldGroup}>
              <label style={styles.label}>New Custodian</label>
              <input style={styles.input} name="newCustodian" value={formData.newCustodian} onChange={handleChange} />
            </div>
            <div style={styles.fieldGroupWide}>
              <label style={styles.label}>Condition Report</label>
              <textarea
                style={{ ...styles.input, ...styles.textarea }}
                name="conditionReport"
                value={formData.conditionReport}
                onChange={handleChange}
              />
            </div>
          </div>

          <div style={styles.buttonRow}>
            <button type="button" style={styles.saveButton} onClick={handleSave}>Save</button>
            <button type="button" style={styles.cancelButton} onClick={() => setShowAddForm(false)}>
              Cancel
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

const styles = {
  page: {
    padding: '24px',
    flex: 1,
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  },
  title: {
    margin: 0,
    fontSize: '28px',
    color: '#0f172a',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '20px',
    padding: '24px',
    boxShadow: '0 10px 20px rgba(15, 23, 42, 0.08)',
    marginBottom: '24px',
  },
  formCard: {
    backgroundColor: '#ffffff',
    borderRadius: '20px',
    padding: '24px',
    boxShadow: '0 10px 20px rgba(15, 23, 42, 0.08)',
    marginTop: '24px',
  },
  tableHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  },
  formHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  },
  sectionTitle: {
    margin: 0,
    fontSize: '18px',
    color: '#0f172a',
  },
  topActions: {
    display: 'flex',
    gap: '12px',
    alignItems: 'center',
  },
  addButton: {
    backgroundColor: '#2563eb',
    color: '#fff',
    padding: '10px 18px',
    borderRadius: '10px',
    border: 'none',
    cursor: 'pointer',
  },
  backButton: {
    backgroundColor: '#ffffff',
    color: '#0f172a',
    padding: '10px 18px',
    borderRadius: '10px',
    border: '1px solid #cbd5e1',
    cursor: 'pointer',
  },
  tableWrapper: {
    overflowX: 'auto',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    minWidth: '900px',
  },
  th: {
    backgroundColor: '#f8fafc',
    color: '#0f172a',
    padding: '12px 14px',
    border: '1px solid #e2e8f0',
    textAlign: 'left',
  },
  td: {
    padding: '12px 14px',
    border: '1px solid #e2e8f0',
    color: '#334155',
  },
  emptyRow: {
    textAlign: 'center',
    padding: '18px',
    color: '#64748b',
  },
  inlineActions: {
    display: 'flex',
    gap: '8px',
    alignItems: 'center',
  },
  actionButton: {
    width: '32px',
    height: '32px',
    padding: 0,
    borderRadius: '8px',
    border: '1px solid #dbe3f0',
    backgroundColor: '#f8fafc',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
    transition: 'all 0.2s ease',
    boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
  },
  deleteButton: {
    backgroundColor: '#fff1f2',
    borderColor: '#fecdd3',
    color: '#be123c',
  },
  formGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
    gap: '16px',
    marginTop: '20px',
  },
  fieldGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  fieldGroupWide: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    gridColumn: 'span 3',
  },
  label: {
    color: '#334155',
    fontSize: '14px',
    fontWeight: 600,
  },
  input: {
    width: '100%',
    padding: '10px 12px',
    borderRadius: '10px',
    border: '1px solid #cbd5e1',
    outline: 'none',
    boxSizing: 'border-box',
    fontSize: '14px',
  },
  textarea: {
    minHeight: '100px',
    resize: 'vertical',
  },
  buttonRow: {
    display: 'flex',
    gap: '12px',
    marginTop: '20px',
  },
  saveButton: {
    padding: '12px 18px',
    borderRadius: '12px',
    border: 'none',
    backgroundColor: '#2563eb',
    color: '#ffffff',
    cursor: 'pointer',
    fontWeight: 600,
  },
  cancelButton: {
    padding: '12px 18px',
    borderRadius: '12px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    cursor: 'pointer',
  },
  closeButton: {
    padding: '8px 12px',
    borderRadius: '8px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#ffffff',
    cursor: 'pointer',
  },
};
