import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { API_URLS } from '../config/api';
import VendorFormModal from '../Components/VendorFormModal';

const PAGE_SIZE = 10;

export default function VendorMaster() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [showInactive, setShowInactive] = useState(false);
  const [page, setPage] = useState(1);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState(null);

  const [deactivateTarget, setDeactivateTarget] = useState(null);
  const [busy, setBusy] = useState(false);

  /* ============ Fetch Vendors ============ */
  const fetchVendors = useCallback(async () => {
    try {
      setLoading(true);
      const res = await axios.get(API_URLS.vendors, {
        params: { activeOnly: showInactive ? 'false' : 'true' },
      });
      if (res.data.success) setVendors(res.data.data || []);
    } catch (err) {
      console.error('Error fetching vendors:', err);
    } finally {
      setLoading(false);
    }
  }, [showInactive]);

  useEffect(() => {
    fetchVendors();
  }, [fetchVendors]);

  /* ============ Reset to page 1 when filters change ============ */
  useEffect(() => {
    setPage(1);
  }, [search, showInactive]);

  /* ============ Client-side search ============ */
  const filteredVendors = vendors.filter((v) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      v.vendorName?.toLowerCase().includes(q) ||
      v.vendorCode?.toLowerCase().includes(q) ||
      v.email?.toLowerCase().includes(q) ||
      v.phone?.toLowerCase().includes(q) ||
      v.gstNumber?.toLowerCase().includes(q) ||
      v.contactPerson?.toLowerCase().includes(q)
    );
  });

  /* ============ Paginate ============ */
  const totalPages = Math.max(1, Math.ceil(filteredVendors.length / PAGE_SIZE));
  const paginatedVendors = filteredVendors.slice(
    (page - 1) * PAGE_SIZE,
    page * PAGE_SIZE
  );

  /* ============ Handlers ============ */
  const handleAdd = () => {
    setEditingVendor(null);
    setModalOpen(true);
  };

  const handleEdit = (vendor) => {
    setEditingVendor(vendor);
    setModalOpen(true);
  };

  const handleDeactivate = async () => {
    if (!deactivateTarget) return;
    try {
      setBusy(true);
      const res = await axios.delete(
        `${API_URLS.vendors}/${deactivateTarget.id}`
      );
      if (res.data.success) {
        alert(`✅ ${res.data.message || 'Vendor deactivated'}`);
        setDeactivateTarget(null);
        fetchVendors();
      } else {
        alert(res.data.message || 'Failed to deactivate vendor');
      }
    } catch (err) {
      console.error('Deactivate error:', err);
      alert('❌ Failed to deactivate vendor');
    } finally {
      setBusy(false);
    }
  };

  const handleReactivate = async (vendor) => {
    if (!window.confirm(`Reactivate vendor "${vendor.vendorName}"?`)) return;
    try {
      const res = await axios.patch(
        `${API_URLS.vendors}/${vendor.id}/reactivate`
      );
      if (res.data.success) {
        alert('✅ Vendor reactivated');
        fetchVendors();
      } else {
        alert(res.data.message || 'Failed to reactivate vendor');
      }
    } catch (err) {
      console.error('Reactivate error:', err);
      alert('❌ Failed to reactivate vendor');
    }
  };

  const handleSave = () => {
    setModalOpen(false);
    setEditingVendor(null);
    fetchVendors();
  };

  /* ============ Render ============ */
  return (
    <div className="data-list-page" style={styles.page}>
      {/* Header */}
      <div className="list-page-header" style={styles.header}>
        <div>
          <h1 style={styles.title}>Vendor Master</h1>
          <p style={styles.subtitle}>
            {filteredVendors.length} vendor(s)
          </p>
        </div>

        <input
          className="list-search"
          type="text"
          placeholder="Search by name, code, email, phone, GST..."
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
          <h2 style={styles.sectionTitle}>Vendor List</h2>
          <button onClick={handleAdd} style={styles.addBtn}>
            + Add Vendor
          </button>
        </div>

        <div className="list-table-wrapper" style={styles.tableWrapper}>
          {loading ? (
            <div style={styles.empty}>Loading vendors...</div>
          ) : filteredVendors.length === 0 ? (
            <div style={styles.empty}>
              {search
                ? `No vendors matching "${search}".`
                : 'No vendors found. Click "+ Add Vendor" to create one.'}
            </div>
          ) : (
            <table className="benchmark-table" style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Code</th>
                  <th style={styles.th}>Vendor Name</th>
                  <th style={styles.th}>Contact Person</th>
                  <th style={styles.th}>Phone</th>
                  <th style={styles.th}>Email</th>
                  <th style={styles.th}>GST Number</th>
                  <th style={styles.th}>Address</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.thCenter}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedVendors.map((v) => (
                  <tr key={v.id}>
                    <td
                      style={{
                        ...styles.tdNowrap,
                        fontWeight: 600,
                        color: '#0f172a',
                      }}
                    >
                      {v.vendorCode}
                    </td>
                    <td style={styles.tdBold}>{v.vendorName}</td>
                    <td style={styles.tdNowrap}>{v.contactPerson || '—'}</td>
                    <td style={styles.tdNowrap}>{v.phone || '—'}</td>
                    <td style={styles.td}>{v.email || '—'}</td>
                    <td style={styles.tdNowrap}>{v.gstNumber || '—'}</td>
                    <td style={styles.td}>{v.address || '—'}</td>
                    <td style={styles.td}>
                      <span
                        style={
                          v.isActive
                            ? styles.badgeActive
                            : styles.badgeInactive
                        }
                      >
                        {v.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td style={styles.tdCenter}>
                      <button
                        onClick={() => handleEdit(v)}
                        style={styles.editBtn}
                        title="Edit"
                      >
                        ✏️
                      </button>
                      {v.isActive ? (
                        <button
                          onClick={() => setDeactivateTarget(v)}
                          style={styles.deactivateBtn}
                          title="Deactivate"
                        >
                           🗑️
                        </button>
                      ) : (
                        <button
                          onClick={() => handleReactivate(v)}
                          style={styles.reactivateBtn}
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
        {filteredVendors.length > 0 && (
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
              Page {page} of {totalPages} ({filteredVendors.length} records)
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
      {modalOpen && (
        <VendorFormModal
          vendor={editingVendor}
          onClose={() => {
            setModalOpen(false);
            setEditingVendor(null);
          }}
          onSave={handleSave}
        />
      )}

      {/* Deactivate Confirmation */}
      {deactivateTarget && (
        <div style={styles.overlay}>
          <div style={styles.confirmBox}>
            <h3 style={styles.confirmTitle}>⚠️ Deactivate Vendor</h3>
            <p style={styles.confirmText}>
              Deactivate <strong>{deactivateTarget.vendorName}</strong> (
              {deactivateTarget.vendorCode})?
              <br />
              <br />
              The vendor won't be selectable for new assets, but existing
              references stay intact. You can reactivate it anytime.
            </p>
            <div style={styles.buttonGroup}>
              <button
                onClick={() => setDeactivateTarget(null)}
                style={styles.cancelBtn}
                disabled={busy}
              >
                Cancel
              </button>
              <button
                onClick={handleDeactivate}
                style={styles.deactivateConfirmBtn}
                disabled={busy}
              >
                {busy ? 'Deactivating...' : 'Deactivate'}
              </button>
            </div>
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
    maxWidth: 440,
    width: '100%',
    boxShadow: '0 20px 40px rgba(15, 23, 42, 0.2)',
  },
  confirmTitle: { margin: '0 0 12px 0', color: '#991b1b', fontSize: 18 },
  confirmText: {
    color: '#334155',
    fontSize: 14,
    lineHeight: 1.5,
    marginBottom: 20,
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
  deactivateConfirmBtn: {
    padding: '10px 24px',
    borderRadius: 8,
    border: 'none',
    backgroundColor: '#dc2626',
    color: '#fff',
    fontWeight: 600,
    cursor: 'pointer',
  },
};