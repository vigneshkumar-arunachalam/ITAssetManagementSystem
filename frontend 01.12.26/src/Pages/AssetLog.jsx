import { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import API_URLS from '../config/api';
import SearchableDropdown from '../Components/SearchableDropdown';

// ✅ Format date + time
const formatDateTime = (transferDate, createdAt) => {
  if (!createdAt) return transferDate || 'null';
  try {
    const d = new Date(createdAt);
    const date = transferDate || d.toISOString().split('T')[0];
    const time = d.toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    return `${date} · ${time}`;
  } catch {
    return transferDate || 'null';
  }
};

// ✅ Relative time
const getRelativeTime = (createdAt) => {
  if (!createdAt) return '';
  try {
    const now = new Date();
    const then = new Date(createdAt);
    const diffMs = now - then;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins} min ago`;
    if (diffHours < 24) return `${diffHours} hr ago`;
    if (diffDays === 1) return 'yesterday';
    if (diffDays < 30) return `${diffDays} days ago`;
    return '';
  } catch {
    return '';
  }
};

// ✅ Color by type
const getTypeStyle = (type) => {
  switch (type) {
    case 'Transfer':
      return { bg: '#eff6ff', border: '#3b82f6', text: '#1e40af', label: 'Transfer', icon: '🔵' };
    case 'Write Off':
      return { bg: '#fef2f2', border: '#ef4444', text: '#991b1b', label: 'Write Off', icon: '🔴' };
    case 'Repair Service':
      return { bg: '#fffbeb', border: '#f59e0b', text: '#92400e', label: 'Repair Service', icon: '🟠' };
    case 'Spares':
      return { bg: '#eef2ff', border: '#6366f1', text: '#3730a3', label: 'Spares', icon: '🔷' };
    case 'Idle':
      return { bg: '#f9fafb', border: '#6b7280', text: '#374151', label: 'Idle', icon: '⚪' };
    case 'In-use':
      return { bg: '#ecfdf5', border: '#10b981', text: '#065f46', label: 'In-use', icon: '🟢' };
    default:
      return { bg: '#f9fafb', border: '#9ca3af', text: '#374151', label: type, icon: '⚙️' };
  }
};

// ✅ Status badge colors
const getStatusStyle = (status) => {
  switch (status) {
    case 'Active':
      return { bg: '#dcfce7', color: '#166534', icon: '🟢' };
    case 'Stock':
      return { bg: '#fef9c3', color: '#854d0e', icon: '🟡' };
    case 'Repair':
      return { bg: '#fef3c7', color: '#92400e', icon: '🟠' };
    case 'Idle':
      return { bg: '#e5e7eb', color: '#374151', icon: '⚪' };
    case 'In-use':
      return { bg: '#d1fae5', color: '#065f46', icon: '🟢' };
    case 'Scrap':
      return { bg: '#fee2e2', color: '#991b1b', icon: '🔴' };
    default:
      return { bg: '#e5e7eb', color: '#374151', icon: '⚪' };
  }
};

// ✅ Parse sparesJson
const parseSpares = (sparesJson) => {
  if (!sparesJson) return [];
  try {
    const parsed = JSON.parse(sparesJson);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export default function AssetLog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialAssetId = searchParams.get('assetId') || '';

  const [assets, setAssets] = useState([]);
  const [assetId, setAssetId] = useState(initialAssetId);
  const [assetData, setAssetData] = useState(null);
  const [transfers, setTransfers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [masterLoading, setMasterLoading] = useState(true);
  const [error, setError] = useState(null);

  // ✅ Ref for print area
  const printAreaRef = useRef(null);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await axios.get(`${API_URLS.assets}/all`);
        setAssets(res.data.data || []);
      } catch (err) {
        console.error('❌ Failed to load assets:', err);
      } finally {
        setMasterLoading(false);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (!assetId) {
      setAssetData(null);
      setTransfers([]);
      return;
    }

    const load = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await axios.get(`${API_URLS.assetLog}/${assetId}`);
        if (res.data.success) {
          setAssetData(res.data.data.asset);
          setTransfers(res.data.data.transfers || []);
        }
      } catch (err) {
        console.error('❌ Failed to load asset log:', err);
        setError(err.response?.data?.message || 'Failed to load asset log');
      } finally {
        setLoading(false);
      }
    };
    load();
    setSearchParams({ assetId }, { replace: true });
  }, [assetId, setSearchParams]);

  const handleAssetChange = (e, selectedOption = null) => {
    const id = selectedOption?.value || e.target.value;
    setAssetId(id);
  };

  // ✅ Export to PDF — opens print dialog
  const handleExportPDF = () => {
    if (!assetData) return;

    const printContent = printAreaRef.current;
    if (!printContent) return;

    const printWindow = window.open('', '_blank', 'width=900,height=700');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Asset History — ${assetData.assetID}</title>
          <style>
            * { box-sizing: border-box; }
            body {
              font-family: 'Segoe UI', Arial, sans-serif;
              padding: 24px;
              color: #0f172a;
              font-size: 13px;
              line-height: 1.5;
            }
            h1 {
              font-size: 22px;
              margin: 0 0 4px 0;
              color: #0f172a;
            }
            .subtitle {
              color: #64748b;
              font-size: 12px;
              margin-bottom: 20px;
            }
            .section-title {
              font-size: 14px;
              font-weight: 700;
              color: #1e293b;
              margin: 24px 0 12px 0;
              padding-bottom: 6px;
              border-bottom: 2px solid #e2e8f0;
            }
            .summary-grid {
              display: grid;
              grid-template-columns: repeat(3, 1fr);
              gap: 12px 20px;
              padding: 14px 18px;
              background: #f8fafc;
              border: 1px solid #e2e8f0;
              border-radius: 10px;
            }
            .summary-item {
              display: flex;
              flex-direction: column;
              gap: 2px;
            }
            .summary-label {
              font-size: 10px;
              color: #64748b;
              font-weight: 600;
              letter-spacing: 0.03em;
              text-transform: uppercase;
            }
            .summary-value {
              font-size: 13px;
              color: #0f172a;
              font-weight: 700;
            }
            .badge {
              display: inline-block;
              padding: 2px 10px;
              border-radius: 10px;
              font-size: 11px;
              font-weight: 700;
              background: #dcfce7;
              color: #166534;
            }
            .event {
              border-left: 3px solid #3b82f6;
              padding: 10px 14px;
              margin-bottom: 10px;
              background: #f8fafc;
              border-radius: 6px;
            }
            .event-header {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 6px;
            }
            .event-type {
              font-weight: 700;
              font-size: 12px;
              color: #1e40af;
            }
            .event-date {
              font-size: 11px;
              color: #64748b;
            }
            .event-row {
              display: flex;
              gap: 6px;
              font-size: 12px;
              color: #334155;
              margin-top: 3px;
            }
            .event-label {
              color: #64748b;
              font-weight: 500;
              min-width: 100px;
            }
            .footer {
              margin-top: 24px;
              padding-top: 12px;
              border-top: 1px solid #e2e8f0;
              font-size: 10px;
              color: #94a3b8;
              text-align: center;
            }
            @media print {
              body { padding: 12px; }
              .event { break-inside: avoid; }
            }
          </style>
        </head>
        <body>
          <h1>Asset History Report</h1>
          <div class="subtitle">Generated on ${new Date().toLocaleString('en-IN')}</div>

          <div class="section-title">Asset Summary</div>
          <div class="summary-grid">
            <div class="summary-item">
              <span class="summary-label">Asset ID</span>
              <span class="summary-value">${assetData.assetID}</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Brand / Model</span>
              <span class="summary-value">${assetData.brand || '—'} ${assetData.model || ''}</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Serial Number</span>
              <span class="summary-value">${assetData.serialNumber || '—'}</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Current Status</span>
              <span class="badge">${assetData.assetStatus?.assetstatusName || 'N/A'}</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Current Custodian</span>
              <span class="summary-value">${assetData.assignedEmployee?.employeeName || 'Unassigned'}</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Current Location</span>
              <span class="summary-value">${assetData.location?.locationName || '—'}</span>
            </div>
            <div class="summary-item">
              <span class="summary-label">Current Department</span>
              <span class="summary-value">${assetData.department?.deptName || '—'}</span>
            </div>
          </div>

          <div class="section-title">History (${transfers.length} event${transfers.length !== 1 ? 's' : ''})</div>

          ${transfers.map((t, idx) => {
            const previous = idx > 0 ? transfers[idx - 1] : null;
            const fromEmployee = previous?.newEmployee?.employeeName || null;
            const toEmployee = t.newEmployee?.employeeName || null;
            const fromLocation = previous?.newLocation?.locationName || null;
            const toLocation = t.newLocation?.locationName || null;
            const fromDepartment = previous?.newDepartment?.deptName || null;
            const toDepartment = t.newDepartment?.deptName || null;
            const sparesList = t.transferType === 'Spares' ? parseSpares(t.sparesJson) : [];
            const sparesCost = t.sparesCost ? parseFloat(t.sparesCost) : 0;

            let rows = '';

            // Custodian
            if (toEmployee || (fromEmployee && fromEmployee !== toEmployee)) {
              const val = fromEmployee && toEmployee && fromEmployee !== toEmployee
                ? `${fromEmployee} → ${toEmployee}`
                : (toEmployee || fromEmployee);
              rows += `<div class="event-row"><span class="event-label">Custodian:</span><span>${val}</span></div>`;
            }

            // Location
            if (toLocation || (fromLocation && fromLocation !== toLocation)) {
              const val = fromLocation && toLocation && fromLocation !== toLocation
                ? `${fromLocation} → ${toLocation}`
                : (toLocation || fromLocation);
              rows += `<div class="event-row"><span class="event-label">Location:</span><span>${val}</span></div>`;
            }

            // Department
            if (toDepartment || (fromDepartment && fromDepartment !== toDepartment)) {
              const val = fromDepartment && toDepartment && fromDepartment !== toDepartment
                ? `${fromDepartment} → ${toDepartment}`
                : (toDepartment || fromDepartment);
              rows += `<div class="event-row"><span class="event-label">Department:</span><span>${val}</span></div>`;
            }

            // Repair Service specifics
            if (t.transferType === 'Repair Service') {
              if (t.assetIssue) rows += `<div class="event-row"><span class="event-label">Issue:</span><span>${t.assetIssue}</span></div>`;
              if (t.actionTaken) rows += `<div class="event-row"><span class="event-label">Action Taken:</span><span>${t.actionTaken}</span></div>`;
              if (t.vendorName) rows += `<div class="event-row"><span class="event-label">Vendor:</span><span>${t.vendorName}${t.vendorBillNo ? ` (Bill: ${t.vendorBillNo})` : ''}</span></div>`;
              if (t.cost) rows += `<div class="event-row"><span class="event-label">Repair Cost:</span><span>₹${parseFloat(t.cost).toFixed(2)}</span></div>`;
            }

            // Spares specifics
            if (t.transferType === 'Spares') {
              if (t.assetIssue) rows += `<div class="event-row"><span class="event-label">Issue:</span><span>${t.assetIssue}</span></div>`;
              if (t.vendorName) rows += `<div class="event-row"><span class="event-label">Vendor:</span><span>${t.vendorName}${t.vendorBillNo ? ` (Bill: ${t.vendorBillNo})` : ''}</span></div>`;
              if (sparesList.length > 0) rows += `<div class="event-row"><span class="event-label">Items:</span><span>${sparesList.length} item${sparesList.length !== 1 ? 's' : ''}</span></div>`;
              if (sparesCost > 0) rows += `<div class="event-row"><span class="event-label">Total Cost:</span><span>₹${sparesCost.toFixed(2)}</span></div>`;
            }

            // Idle
            if (t.transferType === 'Idle' && t.idleFromDate) {
              rows += `<div class="event-row"><span class="event-label">Idle From:</span><span>${t.idleFromDate}</span></div>`;
            }

            // In-use
            if (t.transferType === 'In-use' && t.inUseFromDate) {
              rows += `<div class="event-row"><span class="event-label">In-use From:</span><span>${t.inUseFromDate}</span></div>`;
            }

            // Condition
            if (t.assetCondition) {
              rows += `<div class="event-row"><span class="event-label">Condition:</span><span>${t.assetCondition.assetconditionName}</span></div>`;
            }

            // Remarks
            if (t.remarks) {
              rows += `<div class="event-row"><span class="event-label">Remarks:</span><span>${t.remarks}</span></div>`;
            }

            return `
              <div class="event">
                <div class="event-header">
                  <span class="event-type">${t.transferType}</span>
                  <span class="event-date">${formatDateTime(t.transferDate, t.createdAt)}</span>
                </div>
                ${rows}
              </div>
            `;
          }).join('')}

          <div class="footer">
            Asset Management System · Generated on ${new Date().toLocaleString('en-IN')}
          </div>
        </body>
      </html>
    `);

    printWindow.document.close();

    // Wait for content, then print
    printWindow.onload = () => {
      printWindow.focus();
      printWindow.print();
      // printWindow.close(); // uncomment to auto-close after print
    };

    // Fallback trigger (some browsers)
    setTimeout(() => {
      printWindow.focus();
      printWindow.print();
    }, 500);
  };

  if (masterLoading) {
    return <div style={{ padding: 40, textAlign: 'center' }}>Loading assets...</div>;
  }

  const statusStyle = assetData ? getStatusStyle(assetData.assetStatus?.assetstatusName) : null;

  return (
    <div style={styles.page}>
      <header style={styles.header}>
        <div>
          <h1 style={styles.title}>Asset Log</h1>
          <p style={styles.subtitle}>
            Complete history of an asset — custodian changes, repairs, write-offs, etc.
          </p>
        </div>
        {/* ✅ Export button */}
        {assetData && (
          <button
            onClick={handleExportPDF}
            style={styles.exportBtn}
            title="Export to PDF / Print"
          >
            🖨️ Export to PDF
          </button>
        )}
      </header>

      <section style={styles.card} ref={printAreaRef}>
        <div style={styles.pickerRow}>
          <SearchableDropdown
            label="Select Asset"
            placeholder="Search asset by ID, brand, model..."
            value={assetId}
            onChange={handleAssetChange}
            options={assets.map((a) => ({
              value: a.id,
              label: `${a.assetID} — ${a.brand || ''} ${a.model || ''}`.trim(),
              subLabel: a.serialNumber || '',
            }))}
            searchKeys={['label', 'subLabel']}
            style={{ name: 'assetId' }}
          />
        </div>

        {!assetId && (
          <div style={styles.emptyState}>
            <p>🔍 Select an asset above to view its history.</p>
          </div>
        )}

        {assetId && loading && (
          <div style={styles.emptyState}>
            <p>Loading history...</p>
          </div>
        )}

        {error && <div style={styles.errorBox}>{error}</div>}

        {assetData && !loading && (
          <>
            <div style={styles.assetSummary}>
              <div style={styles.summaryItem}>
                <span style={styles.summaryLabel}>🆔 Asset ID</span>
                <span style={styles.summaryValue}>{assetData.assetID}</span>
              </div>
              <div style={styles.summaryItem}>
                <span style={styles.summaryLabel}>🏷️ Brand / Model</span>
                <span style={styles.summaryValue}>
                  {assetData.brand || '—'} {assetData.model || ''}
                </span>
              </div>
              <div style={styles.summaryItem}>
                <span style={styles.summaryLabel}>📟 Serial Number</span>
                <span style={styles.summaryValue}>{assetData.serialNumber || '—'}</span>
              </div>
              <div style={styles.summaryItem}>
                <span style={styles.summaryLabel}>📊 Current Status</span>
                <span
                  style={{
                    ...styles.statusBadgeEnhanced,
                    backgroundColor: statusStyle?.bg || '#e5e7eb',
                    color: statusStyle?.color || '#374151',
                  }}
                >
                  {statusStyle?.icon} {assetData.assetStatus?.assetstatusName || 'N/A'}
                </span>
              </div>
              <div style={styles.summaryItem}>
                <span style={styles.summaryLabel}>👤 Current Custodian</span>
                <span style={styles.custodianValue}>
                  {assetData.assignedEmployee?.employeeName || 'Unassigned'}
                </span>
              </div>
              <div style={styles.summaryItem}>
                <span style={styles.summaryLabel}>📍 Current Location</span>
                <span style={styles.summaryValue}>
                  {assetData.location?.locationName || '—'}
                </span>
              </div>
              <div style={styles.summaryItem}>
                <span style={styles.summaryLabel}>🏢 Current Department</span>
                <span style={styles.summaryValue}>
                  {assetData.department?.deptName || '—'}
                </span>
              </div>
            </div>

            <h2 style={styles.sectionTitle}>
              History ({transfers.length} event{transfers.length !== 1 ? 's' : ''})
            </h2>

            {transfers.length === 0 ? (
              <div style={styles.emptyState}>
                <p>No history recorded for this asset yet.</p>
              </div>
            ) : (
              <ol style={styles.timeline}>
                {transfers.map((t, idx) => {
                  const previous = idx > 0 ? transfers[idx - 1] : null;
                  const typeStyle = getTypeStyle(t.transferType);

                  const fromEmployee = previous?.newEmployee?.employeeName || null;
                  const toEmployee = t.newEmployee?.employeeName || null;
                  const fromLocation = previous?.newLocation?.locationName || null;
                  const toLocation = t.newLocation?.locationName || null;
                  const fromDepartment = previous?.newDepartment?.deptName || null;
                  const toDepartment = t.newDepartment?.deptName || null;

                  const showCustodian = toEmployee || (fromEmployee && fromEmployee !== toEmployee);
                  const showLocation = toLocation || (fromLocation && fromLocation !== toLocation);
                  const showDepartment = toDepartment || (fromDepartment && fromDepartment !== toDepartment);

                  const sparesList = t.transferType === 'Spares' ? parseSpares(t.sparesJson) : [];
                  const sparesCost = t.sparesCost ? parseFloat(t.sparesCost) : 0;

                  return (
                    <li key={t.id} style={styles.timelineItem}>
                      <div
                        style={{
                          ...styles.timelineDot,
                          backgroundColor: typeStyle.border,
                          boxShadow: `0 0 0 2px ${typeStyle.border}`,
                        }}
                      />
                      <div
                        style={{
                          ...styles.timelineContent,
                          borderLeft: `4px solid ${typeStyle.border}`,
                          backgroundColor: typeStyle.bg,
                        }}
                      >
                        <div style={styles.timelineHeader}>
                          <span
                            style={{
                              ...styles.timelineType,
                              backgroundColor: typeStyle.bg,
                              color: typeStyle.text,
                              border: `1px solid ${typeStyle.border}`,
                            }}
                          >
                            {typeStyle.icon} {typeStyle.label}
                          </span>
                          <span style={styles.timelineDate}>
                            {getRelativeTime(t.createdAt) && (
                              <span style={styles.relativeTime}>
                                {getRelativeTime(t.createdAt)} ·{' '}
                              </span>
                            )}
                            {formatDateTime(t.transferDate, t.createdAt)}
                          </span>
                        </div>

                        {showCustodian && (
                          <div style={styles.timelineRow}>
                            <span style={styles.timelineLabel}>Custodian:</span>
                            <span>
                              {fromEmployee && toEmployee && fromEmployee !== toEmployee ? (
                                <>
                                  <strong>{fromEmployee}</strong> → <strong>{toEmployee}</strong>
                                </>
                              ) : (
                                <strong>{toEmployee || fromEmployee}</strong>
                              )}
                            </span>
                          </div>
                        )}

                        {showLocation && (
                          <div style={styles.timelineRow}>
                            <span style={styles.timelineLabel}>Location:</span>
                            <span>
                              {fromLocation && toLocation && fromLocation !== toLocation ? (
                                <>
                                  {fromLocation} → <strong>{toLocation}</strong>
                                </>
                              ) : (
                                <strong>{toLocation || fromLocation}</strong>
                              )}
                            </span>
                          </div>
                        )}

                        {showDepartment && (
                          <div style={styles.timelineRow}>
                            <span style={styles.timelineLabel}>Department:</span>
                            <span>
                              {fromDepartment && toDepartment && fromDepartment !== toDepartment ? (
                                <>
                                  {fromDepartment} → <strong>{toDepartment}</strong>
                                </>
                              ) : (
                                <strong>{toDepartment || fromDepartment}</strong>
                              )}
                            </span>
                          </div>
                        )}

                        {t.transferType === 'Repair Service' && (
                          <>
                            {t.assetIssue && (
                              <div style={styles.timelineRow}>
                                <span style={styles.timelineLabel}>Issue:</span>
                                <span>{t.assetIssue}</span>
                              </div>
                            )}
                            {t.actionTaken && (
                              <div style={styles.timelineRow}>
                                <span style={styles.timelineLabel}>Action Taken:</span>
                                <span>{t.actionTaken}</span>
                              </div>
                            )}
                            {t.vendorName && (
                              <div style={styles.timelineRow}>
                                <span style={styles.timelineLabel}>Vendor:</span>
                                <span>
                                  {t.vendorName}
                                  {t.vendorBillNo && (
                                    <span style={styles.billNo}> (Bill: {t.vendorBillNo})</span>
                                  )}
                                </span>
                              </div>
                            )}
                            {t.cost && (
                              <div style={styles.timelineRow}>
                                <span style={styles.timelineLabel}>Repair Cost:</span>
                                <strong style={styles.costValue}>
                                  ₹{parseFloat(t.cost).toFixed(2)}
                                </strong>
                              </div>
                            )}
                          </>
                        )}

                        {t.transferType === 'Spares' && (
                          <>
                            {t.assetIssue && (
                              <div style={styles.timelineRow}>
                                <span style={styles.timelineLabel}>Issue:</span>
                                <span>{t.assetIssue}</span>
                              </div>
                            )}
                            {t.vendorName && (
                              <div style={styles.timelineRow}>
                                <span style={styles.timelineLabel}>Vendor:</span>
                                <span>
                                  {t.vendorName}
                                  {t.vendorBillNo && (
                                    <span style={styles.billNo}> (Bill: {t.vendorBillNo})</span>
                                  )}
                                </span>
                              </div>
                            )}
                            {sparesList.length > 0 && (
                              <div style={styles.timelineRow}>
                                <span style={styles.timelineLabel}>Items:</span>
                                <span>
                                  {sparesList.length} item{sparesList.length !== 1 ? 's' : ''}
                                </span>
                              </div>
                            )}
                            {sparesCost > 0 && (
                              <div style={styles.timelineRow}>
                                <span style={styles.timelineLabel}>Total Cost:</span>
                                <strong style={styles.costValue}>₹{sparesCost.toFixed(2)}</strong>
                              </div>
                            )}
                          </>
                        )}

                        {t.transferType === 'Write Off' && t.remarks && (
                          <div style={styles.timelineRow}>
                            <span style={styles.timelineLabel}>Reason:</span>
                            <span>{t.remarks}</span>
                          </div>
                        )}

                        {t.transferType === 'Idle' && t.idleFromDate && (
                          <div style={styles.timelineRow}>
                            <span style={styles.timelineLabel}>Idle From:</span>
                            <span>{t.idleFromDate}</span>
                          </div>
                        )}

                        {t.transferType === 'In-use' && t.inUseFromDate && (
                          <div style={styles.timelineRow}>
                            <span style={styles.timelineLabel}>In-use From:</span>
                            <span>{t.inUseFromDate}</span>
                          </div>
                        )}

                        {t.assetCondition && (
                          <div style={styles.timelineRow}>
                            <span style={styles.timelineLabel}>Condition:</span>
                            <span>{t.assetCondition.assetconditionname || t.assetCondition.assetconditionName}</span>
                          </div>
                        )}

                        {t.remarks && t.transferType !== 'Write Off' && (
                          <div style={styles.timelineRow}>
                            <span style={styles.timelineLabel}>Remarks:</span>
                            <span>{t.remarks}</span>
                          </div>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </>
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
    alignItems: 'flex-start',
    gap: 16,
    marginBottom: '24px',
    flexWrap: 'wrap',
  },
  title: { margin: 0, fontSize: '28px', color: '#0f172a' },
  subtitle: { margin: '8px 0 0', color: '#475569' },
  exportBtn: {
    padding: '10px 20px',
    borderRadius: 10,
    border: '1px solid #2563eb',
    backgroundColor: '#2563eb',
    color: '#fff',
    fontWeight: 600,
    fontSize: 14,
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: 6,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: '20px',
    padding: '24px',
    boxShadow: '0 10px 20px rgba(15, 23, 42, 0.08)',
  },
  pickerRow: { maxWidth: '500px', marginBottom: '24px' },
  assetSummary: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
    gap: '20px',
    padding: '20px 24px',
    backgroundColor: '#f8fafc',
    borderRadius: '14px',
    marginBottom: '28px',
    border: '1px solid #e2e8f0',
  },
  summaryItem: { display: 'flex', flexDirection: 'column', gap: '6px' },
  summaryLabel: {
    fontSize: '12px',
    color: '#64748b',
    fontWeight: 600,
    letterSpacing: '0.02em',
    textTransform: 'uppercase',
  },
  summaryValue: { fontSize: '15px', color: '#0f172a', fontWeight: 700, lineHeight: 1.4 },
  custodianValue: { fontSize: '15px', color: '#1e40af', fontWeight: 700, lineHeight: 1.4 },
  statusBadgeEnhanced: {
    display: 'inline-block',
    padding: '6px 14px',
    borderRadius: '14px',
    fontSize: '13px',
    fontWeight: 700,
    alignSelf: 'flex-start',
  },
  sectionTitle: { fontSize: '18px', color: '#1e293b', marginBottom: '16px' },
  timeline: {
    listStyle: 'none',
    padding: 0,
    margin: 0,
    position: 'relative',
    paddingLeft: '24px',
  },
  timelineItem: {
    position: 'relative',
    paddingBottom: '20px',
    borderLeft: '2px solid #e2e8f0',
    paddingLeft: '24px',
    marginLeft: '8px',
  },
  timelineDot: {
    position: 'absolute',
    left: '-7px',
    top: '6px',
    width: '12px',
    height: '12px',
    borderRadius: '50%',
    border: '2px solid #fff',
  },
  timelineContent: {
    padding: '14px 16px',
    borderRadius: '10px',
    border: '1px solid #e2e8f0',
  },
  timelineHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '8px',
    flexWrap: 'wrap',
    gap: '8px',
  },
  timelineType: {
    fontSize: '13px',
    fontWeight: 700,
    padding: '3px 10px',
    borderRadius: '6px',
  },
  timelineDate: { fontSize: '12px', color: '#64748b', fontWeight: 500 },
  relativeTime: { color: '#2563eb', fontWeight: 600 },
  timelineRow: {
    fontSize: '13px',
    color: '#334155',
    marginTop: '4px',
    display: 'flex',
    gap: '6px',
  },
  timelineLabel: { color: '#64748b', minWidth: '100px', fontWeight: 500 },
  costValue: { color: '#059669', fontWeight: 700 },
  billNo: { color: '#64748b', fontSize: '12px' },
  emptyState: {
    textAlign: 'center',
    padding: '40px 20px',
    color: '#64748b',
    fontSize: '14px',
  },
  errorBox: {
    backgroundColor: '#fee2e2',
    color: '#991b1b',
    padding: '12px 16px',
    borderRadius: '8px',
    marginTop: '16px',
  },
};