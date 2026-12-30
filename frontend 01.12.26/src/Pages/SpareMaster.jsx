import { useState, useEffect } from 'react';
import axios from 'axios';
import API_URLS from '../config/api';
import { showAlert } from '../utils/swalService';

const PAGE_SIZE = 10;

export default function SpareMaster() {
  const [spares, setSpares] = useState([]);
  const [showInactive, setShowInactive] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    spareName: '',
    spareCode: '',
    isActive: true,
  });
  const [error, setError] = useState(null);

  /* ============ Fetch ============ */
  const fetchSpares = async () => {
    try {
      setLoading(true);
      const url = showInactive
        ? `${API_URLS.spareDetails}?activeOnly=false`
        : API_URLS.spareDetails;
      const res = await axios.get(url);
      setSpares(res.data.data || []);
      setError(null);
    } catch (err) {
      console.error('❌ fetchSpares error:', err);
      setError(err.response?.data?.message || 'Failed to load spares');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSpares();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showInactive]);

  /* ============ Reset page on filter change ============ */
  useEffect(() => {
    setPage(1);
  }, [search, showInactive]);

  /* ============ Search ============ */
  const filteredSpares = spares.filter((s) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      s.spareName?.toLowerCase().includes(q) ||
      s.spareCode?.toLowerCase().includes(q)
    );
  });

  /* ============ Paginate ============ */
  const totalPages = Math.max(1, Math.ceil(filteredSpares.length / PAGE_SIZE));
  const paginatedSpares = filteredSpares.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  /* ============ Handlers ============ */
  const handleAdd = () => {
    setEditingId(null);
    setFormData({ spareName: '', spareCode: '', isActive: true });
    setIsModalOpen(true);
  };

  const handleEdit = (spare) => {
    setEditingId(spare.id);
    setFormData({
      spareName: spare.spareName,
      spareCode: spare.spareCode,
      isActive: spare.isActive,
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await axios.put(`${API_URLS.spareDetails}/${editingId}`, formData);
        showAlert.warning('✅ Spare updated');
      } else {
        await axios.post(API_URLS.spareDetails, formData);
        showAlert.warning('✅ Spare created');
      }
      setIsModalOpen(false);
      fetchSpares();
    } catch (err) {
      showAlert.error(err.response?.data?.message || 'Failed to save');
    }
  };

  const handleDelete = async (id) => {
    if (
      !window.confirm(
        'Deactivate this spare? It will no longer appear in new records.'
      )
    )
      return;
    try {
      await axios.delete(`${API_URLS.spareDetails}/${id}`);
      showAlert.success('✅ Spare deactivated');
      fetchSpares();
    } catch (err) {
      showAlert.error(err.response?.data?.message || 'Failed to deactivate');
    }
  };

  const handleReactivate = async (id) => {
    if (!window.confirm('Reactivate this spare?')) return;
    try {
      await axios.post(`${API_URLS.spareDetails}/${id}/reactivate`);
      showAlert.success('✅ Spare reactivated');
      fetchSpares();
    } catch (err) {
      showAlert.error(err.response?.data?.message || 'Failed to reactivate');
    }
  };

  /* ============ Render ============ */
  return (
    <div className="data-list-page" style={styles.page}>
      {/* Header */}
      <div className="list-page-header" style={styles.header}>
        <div>
          <h1 style={styles.title}>Spare Master</h1>
          <p style={styles.subtitle}>{filteredSpares.length} record(s)</p>
        </div>

        <input
          className="list-search"
          type="text"
          placeholder="Search by name or code..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={styles.searchInput}
        />
      </div>

      {/* Card */}
      <div className="list-page-card" style={styles.card}>
        <div className="list-top-actions" style={styles.topActions}>
          <label style={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={showInactive}
              onChange={(e) => setShowInactive(e.target.checked)}
            />
            Show inactive
          </label>
        </div>

        <div className="list-table-header" style={styles.sectionHeader}>
          <h2 style={styles.sectionTitle}>Spare List</h2>
          <button onClick={handleAdd} style={styles.addBtn}>
            + Add Spare
          </button>
        </div>

        {error && <div style={styles.errorBox}>{error}</div>}

        <div className="list-table-wrapper" style={styles.tableWrapper}>
          {loading ? (
            <div style={styles.empty}>Loading spares...</div>
          ) : filteredSpares.length === 0 ? (
            <div style={styles.empty}>
              {search
                ? `No spares matching "${search}".`
                : 'No spares found. Click "+ Add Spare" to create one.'}
            </div>
          ) : (
            <table className="benchmark-table" style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Spare Name</th>
                  <th style={styles.th}>Spare Code</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.thCenter}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedSpares.map((s) => (
                  <tr key={s.id}>
                    <td style={styles.tdBold}>{s.spareName}</td>
                    <td
                      style={{
                        ...styles.tdNowrap,
                        fontWeight: 600,
                        color: '#0f172a',
                      }}
                    >
                      {s.spareCode}
                    </td>
                    <td style={styles.td}>
                      <span
                        style={
                          s.isActive
                            ? styles.badgeActive
                            : styles.badgeInactive
                        }
                      >
                        {s.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={styles.tdCenter}>
                      <button
                        style={styles.editBtn}
                        onClick={() => handleEdit(s)}
                        title="Edit"
                      >
                        ✏️
                      </button>
                      {s.isActive ? (
                        <button
                          style={styles.deactivateBtn}
                          onClick={() => handleDelete(s.id)}
                          title="Deactivate"
                        >
                          🗑️
                        </button>
                      ) : (
                        <button
                          style={styles.reactivateBtn}
                          onClick={() => handleReactivate(s.id)}
                          title="Reactivate"
                        >
                          ↺
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Pagination */}
        {filteredSpares.length > 0 && (
          <div style={styles.pagination}>
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              style={{
                ...styles.pageBtn,
                opacity: page === 1 ? 0.5 : 1,
                cursor: page === 1 ? 'not-allowed' : 'pointer',
              }}
            >
              ← Previous
            </button>

            <span style={styles.pageInfo}>
              Page {page} of {totalPages} ({filteredSpares.length} records)
            </span>

            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              style={{
                ...styles.pageBtn,
                opacity: page >= totalPages ? 0.5 : 1,
                cursor: page >= totalPages ? 'not-allowed' : 'pointer',
              }}
            >
              Next →
            </button>
          </div>
        )}
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div style={styles.overlay}>
          <div style={styles.confirmBox}>
            <h3 style={styles.confirmTitle}>
              {editingId ? '✏️ Edit Spare' : '➕ Add New Spare'}
            </h3>

            <form onSubmit={handleSave} style={styles.modalForm}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Spare Name *</label>
                <input
                  type="text"
                  value={formData.spareName}
                  onChange={(e) =>
                    setFormData({ ...formData, spareName: e.target.value })
                  }
                  style={styles.input}
                  placeholder="e.g., RAM 8GB DDR4"
                  required
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Spare Code *</label>
                <input
                  type="text"
                  value={formData.spareCode}
                  onChange={(e) =>
                    setFormData({ ...formData, spareCode: e.target.value })
                  }
                  style={styles.input}
                  placeholder="e.g., SP-RAM-8GB"
                  required
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.checkboxLabel}>
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) =>
                      setFormData({ ...formData, isActive: e.target.checked })
                    }
                  />
                  Active
                </label>
              </div>

              <div style={styles.buttonGroup}>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  style={styles.cancelBtn}
                >
                  Cancel
                </button>
                <button type="submit" style={styles.submitBtn}>
                  {editingId ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* ============================================
   STYLES
   ============================================ */
const styles = {
  page: {
    padding: 24,
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 16,
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 700,
    color: '#0f172a',
    margin: 0,
  },
  subtitle: { fontSize: 13, color: '#64748b', margin: '4px 0 0 0' },
  searchInput: {
    width: 260,
    padding: '10px 12px',
    borderRadius: 8,
    border: '1px solid #d1d5db',
    fontSize: 13,
    outline: 'none',
    backgroundColor: '#fff',
    flexShrink: 0,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
  },
  topActions: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    paddingBottom: 16,
    borderBottom: '1px solid #e2e8f0',
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontSize: 13,
    color: '#334155',
    cursor: 'pointer',
  },
  addBtn: {
    padding: '10px 18px',
    borderRadius: 8,
    border: 'none',
    backgroundColor: '#2563eb',
    color: '#fff',
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
  },
  sectionHeader: { marginTop: 16, marginBottom: 16 },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 700,
    color: '#0f172a',
    margin: 0,
  },
  errorBox: {
    backgroundColor: '#fee2e2',
    color: '#991b1b',
    padding: '10px 14px',
    borderRadius: 8,
    marginBottom: 12,
    fontSize: 13,
  },
  tableWrapper: { overflowX: 'auto' },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    fontSize: 13,
    minWidth: 1100,
  },
  th: {
    textAlign: 'left',
    padding: '10px 12px',
    fontSize: 13,
    fontWeight: 700,
    color: '#0f172a',
    backgroundColor: 'transparent',
    borderBottom: '1px solid #e2e8f0',
    whiteSpace: 'nowrap',
  },
  thCenter: {
    textAlign: 'center',
    padding: '10px 12px',
    fontSize: 13,
    fontWeight: 700,
    color: '#0f172a',
    backgroundColor: 'transparent',
    borderBottom: '1px solid #e2e8f0',
    whiteSpace: 'nowrap',
  },
  td: {
    padding: '12px 12px',
    color: '#334155',
    verticalAlign: 'middle',
  },
  tdNowrap: {
    padding: '12px 12px',
    color: '#334155',
    verticalAlign: 'middle',
    whiteSpace: 'nowrap',
  },
  tdBold: {
    padding: '12px 12px',
    color: '#0f172a',
    fontWeight: 600,
    verticalAlign: 'middle',
  },
  tdCenter: {
    padding: '12px 12px',
    textAlign: 'center',
    whiteSpace: 'nowrap',
    verticalAlign: 'middle',
  },
  badgeActive: {
    display: 'inline-block',
    padding: '3px 10px',
    borderRadius: 10,
    backgroundColor: '#dcfce7',
    color: '#166534',
    fontSize: 12,
    fontWeight: 600,
  },
  badgeInactive: {
    display: 'inline-block',
    padding: '3px 10px',
    borderRadius: 10,
    backgroundColor: '#fee2e2',
    color: '#991b1b',
    fontSize: 12,
    fontWeight: 600,
  },
  editBtn: {
    padding: '4px 8px',
    marginRight: 6,
    borderRadius: 6,
    border: '1px solid #fed7aa',
    backgroundColor: '#fff',
    color: '#c2410c',
    cursor: 'pointer',
    fontSize: 14,
  },
  deactivateBtn: {
    padding: '4px 8px',
    borderRadius: 6,
    border: '1px solid #fecaca',
    backgroundColor: '#fff',
    color: '#be123c',
    cursor: 'pointer',
    fontSize: 14,
  },
  reactivateBtn: {
    padding: '4px 8px',
    borderRadius: 6,
    border: '1px solid #bbf7d0',
    backgroundColor: '#fff',
    color: '#166534',
    cursor: 'pointer',
    fontSize: 14,
  },
  empty: {
    padding: '40px 20px',
    textAlign: 'center',
    color: '#64748b',
    fontSize: 14,
  },
  pagination: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
    marginTop: 20,
    paddingTop: 16,
    borderTop: '1px solid #e2e8f0',
  },
  pageBtn: {
    padding: '8px 16px',
    borderRadius: 8,
    border: '1px solid #d1d5db',
    backgroundColor: '#fff',
    color: '#334155',
    fontSize: 13,
    fontWeight: 500,
    cursor: 'pointer',
  },
  pageInfo: { fontSize: 13, color: '#64748b' },
  overlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: 16,
  },
  confirmBox: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    maxWidth: 480,
    width: '100%',
    boxShadow: '0 20px 40px rgba(15, 23, 42, 0.2)',
  },
  confirmTitle: {
    margin: '0 0 16px 0',
    color: '#1e293b',
    fontSize: 18,
  },
  modalForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  },
  formGroup: { display: 'flex', flexDirection: 'column', gap: 4 },
  label: { fontSize: 13, fontWeight: 600, color: '#334155' },
  input: {
    padding: '10px 12px',
    borderRadius: 8,
    border: '1px solid #d1d5db',
    fontSize: 14,
    outline: 'none',
  },
  buttonGroup: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 24,
    paddingTop: 16,
    borderTop: '1px solid #e2e8f0',
  },
  cancelBtn: {
    padding: '10px 24px',
    borderRadius: 8,
    border: '1px solid #d1d5db',
    backgroundColor: '#fff',
    cursor: 'pointer',
  },
  submitBtn: {
    padding: '10px 24px',
    borderRadius: 8,
    border: 'none',
    backgroundColor: '#2563eb',
    color: '#fff',
    fontWeight: 600,
    cursor: 'pointer',
  },
};