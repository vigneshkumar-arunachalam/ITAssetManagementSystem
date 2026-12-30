import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_URLS from '../config/api';
import { useAssetTransfers } from '../context/AssetTransferContext';

export default function WriteOffList() {
  const {
    transfers,
    loading,
    error,
    pagination,
    fetchTransfers,
  } = useAssetTransfers();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTransferIds, setSelectedTransferIds] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(5);
  const [isDeleting, setIsDeleting] = useState(false);
  const navigate = useNavigate();

  const FORCED_TYPE = 'Write Off';

  useEffect(() => {
    fetchTransfers(currentPage, itemsPerPage, searchTerm, FORCED_TYPE);
  }, [fetchTransfers, currentPage, itemsPerPage, searchTerm]);

  const filteredTransfers = transfers;

  const allFilteredSelected =
    filteredTransfers.length > 0 &&
    filteredTransfers.every((t) => selectedTransferIds.includes(t.id));

  const toggleTransferSelection = (transferId) => {
    setSelectedTransferIds((prev) =>
      prev.includes(transferId)
        ? prev.filter((id) => id !== transferId)
        : [...prev, transferId]
    );
  };

  const toggleSelectAll = () => {
    const filteredIds = filteredTransfers.map((t) => t.id);
    if (allFilteredSelected) {
      setSelectedTransferIds((prev) =>
        prev.filter((id) => !filteredIds.includes(id))
      );
      return;
    }
    setSelectedTransferIds((prev) => {
      const next = new Set(prev);
      filteredIds.forEach((id) => next.add(id));
      return [...next];
    });
  };
  const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  return dateStr.split('T')[0].split('-').reverse().join('-');
};

  // ✅ Revoke one record + restore the asset
  const handleRevoke = async (id) => {
    if (!window.confirm('Revoke this write off? The asset will be restored to Active.')) {
      return;
    }

    try {
      setIsDeleting(true);
      await axios.post(`${API_URLS.assetTransfers}/${id}/revoke`);
      alert('✅ Write off revoked. Asset restored to Active.');
      fetchTransfers(currentPage, itemsPerPage, searchTerm, FORCED_TYPE);
    } catch (err) {
      console.error('❌ Revoke error:', err);
      alert(err.response?.data?.message || 'Failed to revoke');
    } finally {
      setIsDeleting(false);
    }
  };

  // ✅ Revoke MANY records (bulk)
  const handleBulkRevoke = async () => {
    if (selectedTransferIds.length === 0) return;

    const confirmed = window.confirm(
      `Revoke ${selectedTransferIds.length} write off record(s)? All affected assets will be restored to Active.`
    );
    if (!confirmed) return;

    setIsDeleting(true);

    let success = 0;
    let failed = 0;

    for (const id of selectedTransferIds) {
      try {
        await axios.post(`${API_URLS.assetTransfers}/${id}/revoke`);
        success++;
      } catch (err) {
        console.error(`❌ Failed to revoke ${id}:`, err);
        failed++;
      }
    }

    setIsDeleting(false);
    setSelectedTransferIds([]);
    alert(`✅ ${success} revoked${failed ? `, ❌ ${failed} failed` : ''}`);
    fetchTransfers(currentPage, itemsPerPage, searchTerm, FORCED_TYPE);
  };

  const handleSearch = (value) => {
    setSearchTerm(value);
    setCurrentPage(1);
  };

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      setCurrentPage(newPage);
    }
  };

  if (loading && transfers.length === 0) {
    return (
      <div className="data-list-page" style={styles.page}>
        <div style={styles.loadingContainer}>
          <h2>Loading write off records...</h2>
          <div style={styles.spinner}></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="data-list-page" style={styles.page}>
        <div style={styles.errorContainer}>
          <h2 style={{ color: '#dc2626' }}>Error</h2>
          <p>{error}</p>
          <button
            onClick={() => fetchTransfers(currentPage, itemsPerPage, searchTerm, FORCED_TYPE)}
            style={styles.retryButton}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="data-list-page" style={styles.page}>
      <header className="list-page-header" style={styles.header}>
        <div>
          <h1 style={styles.title}>Write Off</h1>
          <p style={styles.subtitle}>{pagination.total} record(s)</p>
        </div>
        <div style={styles.headerActions}>
          <input
            className="list-search"
            type="text"
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search by Asset ID, Name..."
            style={styles.searchInput}
          />
        </div>
      </header>

      <section className="list-page-card" style={styles.tableCard}>
        <div className="list-toolbar" style={styles.toolbar}>
          <button
            style={{
              ...styles.bulkButton,
              ...(selectedTransferIds.length === 0 || isDeleting
                ? styles.disabledButton
                : {}),
            }}
            disabled={selectedTransferIds.length === 0 || isDeleting}
            onClick={handleBulkRevoke}
          >
            ↺ Revoke Selected
          </button>
        </div>

        <div className="list-table-header" style={styles.tableHeader}>
          <h2 style={styles.sectionTitle}>Write Off List</h2>
          <button
            style={styles.addButton}
            onClick={() => navigate('/write-off/new')}
          >
            + Add Write Off
          </button>
        </div>

        <div className="list-table-wrapper" style={styles.tableWrapper}>
          <table className="benchmark-table" style={styles.table}>
            <thead>
              <tr>
                <th style={styles.checkCell}>
                  <input
                    type="checkbox"
                    checked={allFilteredSelected}
                    onChange={toggleSelectAll}
                    aria-label="Select all"
                  />
                </th>
                <th style={{ textAlign: 'left' }}>Asset ID</th>
                <th style={{ textAlign: 'left' }}>Asset Name</th>
                <th style={{ textAlign: 'left' }}>Write Off Date</th>
                <th style={{ textAlign: 'left' }}>Source Dept</th>
                <th style={{ textAlign: 'left' }}>Condition</th>
                <th style={{ textAlign: 'left' }}>Remarks</th>
                <th style={{ textAlign: 'left' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredTransfers.map((t) => (
                <tr key={t.id}>
                  <td style={styles.checkCell}>
                    <input
                      type="checkbox"
                      checked={selectedTransferIds.includes(t.id)}
                      onChange={() => toggleTransferSelection(t.id)}
                      aria-label={`Select ${t.id}`}
                    />
                  </td>
                  <td>{t.asset?.assetID || t.assetId || 'N/A'}</td>
                  <td>{t.assetName || '-'}</td>
                  <td>{formatDate(t.transferDate) || '-'}</td>
                  <td>{t.sourceDepartment?.deptName || '-'}</td>
                  <td>{t.assetCondition?.assetconditionName || '-'}</td>
                  <td>{t.remarks || '-'}</td>
                  <td style={styles.actions}>
                    <button
                      title="Edit"
                      style={styles.actionButton}
                      onClick={() => navigate(`/write-off/edit/${t.id}`)}
                    >
                      ✏️
                    </button>
                    <button
                      title="Revoke Write Off"
                      style={{ ...styles.actionButton, ...styles.revokeButton }}
                      onClick={() => handleRevoke(t.id)}
                      disabled={isDeleting}
                    >
                      ↺
                    </button>
                  </td>
                </tr>
              ))}
              {filteredTransfers.length === 0 && (
                <tr>
                  <td colSpan="8" style={styles.emptyRow}>
                    No write off records found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {pagination.totalPages > 1 && (
          <div style={styles.pagination}>
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1 || loading}
              style={{
                ...styles.pageButton,
                ...(currentPage === 1 || loading ? styles.pageButtonDisabled : {}),
              }}
            >
              ⬅ Previous
            </button>
            <span style={styles.pageInfo}>
              Page <strong>{currentPage}</strong> of <strong>{pagination.totalPages}</strong>{' '}
              ({pagination.total} records)
            </span>
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === pagination.totalPages || loading}
              style={{
                ...styles.pageButton,
                ...(currentPage === pagination.totalPages || loading
                  ? styles.pageButtonDisabled
                  : {}),
              }}
            >
              Next ➡
            </button>
          </div>
        )}
      </section>
    </div>
  );
}

const styles = {
  page: { padding: '24px', flex: 1 },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '16px',
    alignItems: 'center',
    marginBottom: '24px',
  },
  title: { margin: 0, fontSize: '28px', color: '#0f172a' },
  subtitle: { margin: '8px 0 0', color: '#475569' },
  headerActions: { minWidth: '220px' },
  searchInput: {
    width: '100%',
    padding: '10px 14px',
    borderRadius: '10px',
    border: '1px solid #cbd5e1',
    outline: 'none',
    boxSizing: 'border-box',
  },
  tableCard: {
    backgroundColor: '#ffffff',
    borderRadius: '20px',
    padding: '24px',
    boxShadow: '0 10px 20px rgba(15, 23, 42, 0.08)',
  },
  toolbar: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '12px',
    marginBottom: '20px',
    paddingBottom: '16px',
    borderBottom: '1px solid #e2e8f0',
  },
  bulkButton: {
    backgroundColor: '#d97706',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    padding: '10px 16px',
    cursor: 'pointer',
    fontWeight: 600,
  },
  disabledButton: {
    backgroundColor: '#cbd5e1',
    cursor: 'not-allowed',
    color: '#64748b',
  },
  tableHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  },
  sectionTitle: { margin: 0, fontSize: '18px', color: '#0f172a' },
  addButton: {
    backgroundColor: '#2563eb',
    color: '#fff',
    padding: '10px 18px',
    borderRadius: '10px',
    border: 'none',
    cursor: 'pointer',
  },
  tableWrapper: { overflowX: 'auto', fontSize: 'smaller' },
  table: { width: '100%', borderCollapse: 'collapse', minWidth: '1100px' },
  checkCell: { width: '40px', textAlign: 'center' },
  actions: { display: 'flex', gap: '8px', alignItems: 'center' },
  actionButton: {
    width: '32px',
    height: '32px',
    padding: 0,
    borderRadius: '8px',
    borderWidth: '1px',
    borderStyle: 'solid',
    borderColor: '#dbe3f0',
    backgroundColor: '#f8fafc',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
  },
  revokeButton: {
    backgroundColor: '#fef3c7',
    borderColor: '#fde68a',
    color: '#92400e',
    fontWeight: 700,
    fontSize: '16px',
  },
  emptyRow: { textAlign: 'center', padding: '20px 0', color: '#64748b' },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '300px',
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid #e2e8f0',
    borderTopColor: '#2563eb',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  errorContainer: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '300px',
    padding: '20px',
  },
  retryButton: {
    marginTop: '16px',
    padding: '10px 24px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#2563eb',
    color: '#fff',
    cursor: 'pointer',
  },
  pagination: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '15px',
    marginTop: '20px',
    padding: '10px',
  },
  pageButton: {
    padding: '8px 16px',
    borderRadius: '6px',
    border: '1px solid #ddd',
    backgroundColor: '#ffffff',
    cursor: 'pointer',
    fontSize: '14px',
  },
  pageButtonDisabled: {
    padding: '8px 16px',
    borderRadius: '6px',
    border: '1px solid #eee',
    backgroundColor: '#f5f5f5',
    color: '#999',
    cursor: 'not-allowed',
    fontSize: '14px',
  },
  pageInfo: { fontSize: '14px', color: '#475569' },
};

const styleSheet = document.createElement("style");
styleSheet.textContent = `@keyframes spin { to { transform: rotate(360deg); } }`;
document.head.appendChild(styleSheet);