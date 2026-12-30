import { useState, useEffect } from 'react';
import axios from 'axios';
import API_URLS from '../config/api';
import { exportToExcel } from '../utils/exportExcel';
import { exportToPDF } from '../utils/exportPDF';
import { showAlert } from '../utils/swalService';

const REPORT_FETCH_LIMIT = 500;

// ============================================
// Column definitions per report
// ============================================
const REPORTS = [
    {
        key: 'assets',
        title: 'Asset Details',
        subtitle: 'All assets in the system',
        icon: '📦',
        color: '#2563eb',
        hasDateFilter: false,
        hasLocationFilter: true,
        hasDepartmentFilter: true,
        hasAssetFilter: true,
        fetch: () => axios.get(`${API_URLS.assets}/all`),
        mapRow: (a) => ({
            _assetId: a.id,
            _locationId: a.locationId,
            _eventType: a.transferType,
            _departmentId: a.departmentId,
            assetID: a.assetID,
            assetName: `${a.brand || ''} ${a.model || ''}`.trim(),
            type: a.assetType?.assetTypeName || '',
            serialNumber: a.serialNumber || '',
            location: a.location?.locationName || '',
            department: a.department?.deptName || '',
            status: a.assetStatus?.assetstatusName || '',
            condition: a.assetCondition?.assetconditionName || '',
            assignedTo: a.assignedEmployee?.employeeName || 'Unassigned',
            purchaseDate: a.assetPurchaseDate || '',
            unitPrice: a.unitprice || 0,
            totalCost: a.totalcost || 0,
        }),
        columns: [
            { key: 'assetID', label: 'Asset ID' },
            { key: 'assetName', label: 'Asset Name' },
            { key: 'type', label: 'Type' },
            { key: 'serialNumber', label: 'Serial Number' },
            { key: 'location', label: 'Location' },
            { key: 'department', label: 'Department' },
            { key: 'status', label: 'Status' },
            { key: 'condition', label: 'Condition' },
            { key: 'assignedTo', label: 'Assigned To' },
            { key: 'purchaseDate', label: 'Purchase Date' },
            { key: 'unitPrice', label: 'Unit Price' },
            { key: 'totalCost', label: 'Total Cost' },
        ],
    },
    {
        key: 'history',
        title: 'Asset History Log',
        subtitle: 'Complete event history across all assets',
        icon: '📜',
        color: '#0891b2',
        hasDateFilter: true,
        hasLocationFilter: true,
        hasEventTypeFilter: true,
        hasDepartmentFilter: true,
        hasAssetFilter: true,
        fetch: () => axios.get(`${API_URLS.assetTransfers}?limit=${REPORT_FETCH_LIMIT}`),
        mapRow: (t) => ({
            _assetId: t.assetId,
            _date: t.transferDate,
            _eventType: t.transferType,
            _locationId: t.sourceLocationId || t.newLocationId,
            _departmentId: t.sourceDepartmentId || t.newDepartmentId,
            id: t.id,
            assetID: t.asset?.assetID || t.assetId || '',
            assetName: t.assetName || '',
            eventType: t.transferType || '',
            eventDate: t.transferDate || '',
            custodian: t.sourceEmployee?.employeeName || t.newEmployee?.employeeName || '',
            location: t.sourceLocation?.locationName || t.newLocation?.locationName || '',
            department: t.sourceDepartment?.deptName || t.newDepartment?.deptName || '',
            condition: t.assetCondition?.assetconditionName || '',
            vendor: t.vendorName || '',
            cost: t.cost ? parseFloat(t.cost).toFixed(2) : (t.sparesCost ? parseFloat(t.sparesCost).toFixed(2) : ''),
            remarks: t.remarks || '',
        }),
        columns: [
            { key: 'id', label: 'ID' },
            { key: 'assetID', label: 'Asset ID' },
            { key: 'assetName', label: 'Asset Name' },
            { key: 'eventType', label: 'Event' },
            { key: 'eventDate', label: 'Date' },
            { key: 'custodian', label: 'Custodian' },
            { key: 'location', label: 'Location' },
            { key: 'department', label: 'Department' },
            { key: 'condition', label: 'Condition' },
            { key: 'vendor', label: 'Vendor' },
            { key: 'cost', label: 'Cost' },
            { key: 'remarks', label: 'Remarks' },
        ],
    },
    {
        key: 'transfers',
        title: 'Asset Transfers',
        subtitle: 'All transfer history',
        icon: '🔄',
        color: '#3b82f6',
        hasDateFilter: true,
        hasLocationFilter: true,
        hasDepartmentFilter: true,
        hasAssetFilter: true,
        fetch: () => axios.get(`${API_URLS.assetTransfers}?limit=${REPORT_FETCH_LIMIT}&transferType=Transfer`),
        mapRow: (t) => ({
            _assetId: t.assetId,
            _date: t.transferDate,
            _eventType: t.transferType,
            _locationId: t.newLocationId,
            _departmentId: t.newDepartmentId,
            id: t.id,
            assetID: t.asset?.assetID || t.assetId || '',
            assetName: t.assetName || '',
            date: t.transferDate || '',
            toEmployee: t.newEmployee?.employeeName || '',
            toLocation: t.newLocation?.locationName || '',
            toDepartment: t.newDepartment?.deptName || '',
            remarks: t.remarks || '',
        }),
        columns: [
            { key: 'assetID', label: 'Asset ID' },
            { key: 'assetName', label: 'Asset Name' },
            { key: 'date', label: 'Transfer Date' },
            { key: 'toEmployee', label: 'New Employee' },
            { key: 'toLocation', label: 'New Location' },
            { key: 'toDepartment', label: 'New Department' },
            { key: 'remarks', label: 'Remarks' },
        ],
    },
    {
        key: 'writeoffs',
        title: 'Write Off',
        subtitle: 'All write-off records',
        icon: '🔴',
        color: '#dc2626',
        hasDateFilter: true,
        hasLocationFilter: true,
        hasDepartmentFilter: true,
        hasAssetFilter: true,
        fetch: () => axios.get(`${API_URLS.assetTransfers}?limit=${REPORT_FETCH_LIMIT}&transferType=Write Off`),
        mapRow: (t) => ({
            _assetId: t.assetId,
            _date: t.transferDate,
            _eventType: t.transferType,
            _locationId: t.sourceLocationId,
            _departmentId: t.sourceDepartmentId,
            id: t.id,
            assetID: t.asset?.assetID || t.assetId || '',
            assetName: t.assetName || '',
            date: t.transferDate || '',
            sourceDepartment: t.sourceDepartment?.deptName || '',
            condition: t.assetCondition?.assetconditionName || '',
            remarks: t.remarks || '',
        }),
        columns: [
            { key: 'assetID', label: 'Asset ID' },
            { key: 'assetName', label: 'Asset Name' },
            { key: 'date', label: 'Write Off Date' },
            { key: 'sourceDepartment', label: 'Source Dept' },
            { key: 'condition', label: 'Condition' },
            { key: 'remarks', label: 'Reason' },
        ],
    },
    {
        key: 'repairs',
        title: 'Repair Service',
        subtitle: 'All repair records',
        icon: '🟠',
        color: '#f59e0b',
        hasDateFilter: true,
        hasLocationFilter: true,
        hasDepartmentFilter: true,
        hasAssetFilter: true,
        fetch: () => axios.get(`${API_URLS.assetTransfers}?limit=${REPORT_FETCH_LIMIT}&transferType=Repair Service`),
        mapRow: (t) => ({
            _assetId: t.assetId,
            _date: t.transferDate,
            _eventType: t.transferType,
            _locationId: t.sourceLocationId,
            _departmentId: t.sourceDepartmentId,
            id: t.id,
            assetID: t.asset?.assetID || t.assetId || '',
            assetName: t.assetName || '',
            date: t.transferDate || '',
            assetIssue: t.assetIssue || '',
            actionTaken: t.actionTaken || '',
            vendor: t.vendorName || '',
            billNo: t.vendorBillNo || '',
            cost: t.cost ? parseFloat(t.cost).toFixed(2) : '0.00',
            condition: t.assetCondition?.assetconditionName || '',
            remarks: t.remarks || '',
        }),
        columns: [
            { key: 'assetID', label: 'Asset ID' },
            { key: 'assetName', label: 'Asset Name' },
            { key: 'date', label: 'Repair Date' },
            { key: 'assetIssue', label: 'Issue' },
            { key: 'actionTaken', label: 'Action Taken' },
            { key: 'vendor', label: 'Vendor' },
            { key: 'billNo', label: 'Bill No' },
            { key: 'cost', label: 'Cost' },
            { key: 'condition', label: 'Condition' },
        ],
    },
    {
        key: 'idle',
        title: 'Idle',
        subtitle: 'All idle records',
        icon: '⚪',
        color: '#6b7280',
        hasDateFilter: true,
        hasLocationFilter: true,
        hasDepartmentFilter: false,
        hasAssetFilter: true,
        fetch: () => axios.get(`${API_URLS.assetTransfers}?limit=${REPORT_FETCH_LIMIT}&transferType=Idle`),
        mapRow: (t) => ({
            _assetId: t.assetId,
            _eventType: t.transferType,
            _date: t.idleFromDate || t.transferDate,
            _locationId: t.sourceLocationId,
            _departmentId: null,
            id: t.id,
            assetID: t.asset?.assetID || t.assetId || '',
            assetName: t.assetName || '',
            idleFrom: t.idleFromDate || t.transferDate || '',
            location: t.sourceLocation?.locationName || '',
            condition: t.assetCondition?.assetconditionName || '',
            remarks: t.remarks || '',
        }),
        columns: [
            { key: 'assetID', label: 'Asset ID' },
            { key: 'assetName', label: 'Asset Name' },
            { key: 'idleFrom', label: 'Idle From' },
            { key: 'location', label: 'Location' },
            { key: 'condition', label: 'Condition' },
            { key: 'remarks', label: 'Remarks' },
        ],
    },
    {
        key: 'inuse',
        title: 'In-use',
        subtitle: 'All in-use records',
        icon: '🟢',
        color: '#059669',
        hasDateFilter: true,
        hasLocationFilter: true,
        hasDepartmentFilter: true,
        hasAssetFilter: true,
        fetch: () => axios.get(`${API_URLS.assetTransfers}?limit=${REPORT_FETCH_LIMIT}&transferType=In-use`),
        mapRow: (t) => ({
            _assetId: t.assetId,
            _eventType: t.transferType,
            _date: t.inUseFromDate || t.transferDate,
            _locationId: t.sourceLocationId,
            _departmentId: t.sourceDepartmentId,
            id: t.id,
            assetID: t.asset?.assetID || t.assetId || '',
            assetName: t.assetName || '',
            inUseFrom: t.inUseFromDate || t.transferDate || '',
            employee: t.sourceEmployee?.employeeName || t.newEmployee?.employeeName || '',
            location: t.sourceLocation?.locationName || '',
            department: t.sourceDepartment?.deptName || '',
            condition: t.assetCondition?.assetconditionName || '',
        }),
        columns: [
            { key: 'assetID', label: 'Asset ID' },
            { key: 'assetName', label: 'Asset Name' },
            { key: 'inUseFrom', label: 'In-use From' },
            { key: 'employee', label: 'Employee' },
            { key: 'location', label: 'Location' },
            { key: 'department', label: 'Department' },
            { key: 'condition', label: 'Condition' },
        ],
    },
    {
        key: 'spares',
        title: 'Spares',
        subtitle: 'All spares records',
        icon: '🔷',
        color: '#6366f1',
        hasDateFilter: true,
        hasLocationFilter: true,
        hasDepartmentFilter: true,
        hasAssetFilter: true,
        fetch: () => axios.get(`${API_URLS.assetTransfers}?limit=${REPORT_FETCH_LIMIT}&transferType=Spares`),
        mapRow: (t) => ({
            _assetId: t.assetId,
            _eventType: t.transferType,
            _date: t.transferDate,
            _locationId: t.sourceLocationId,
            _departmentId: t.sourceDepartmentId,
            id: t.id,
            assetID: t.asset?.assetID || t.assetId || '',
            assetName: t.assetName || '',
            date: t.transferDate || '',
            vendor: t.vendorName || '',
            billNo: t.vendorBillNo || '',
            items: (() => {
                try {
                    const arr = JSON.parse(t.sparesJson || '[]');
                    return Array.isArray(arr) ? arr.length : 0;
                } catch { return 0; }
            })(),
            totalCost: t.sparesCost ? parseFloat(t.sparesCost).toFixed(2) : '0.00',
            condition: t.assetCondition?.assetconditionName || '',
        }),
        columns: [
            { key: 'assetID', label: 'Asset ID' },
            { key: 'assetName', label: 'Asset Name' },
            { key: 'date', label: 'Spare Date' },
            { key: 'vendor', label: 'Vendor' },
            { key: 'billNo', label: 'Bill No' },
            { key: 'items', label: 'Items' },
            { key: 'totalCost', label: 'Total Cost' },
            { key: 'condition', label: 'Condition' },
        ],
    },
    {
        key: 'employees',
        title: 'Employees',
        subtitle: 'All employees',
        icon: '👤',
        color: '#7c3aed',
        hasDateFilter: false,
        hasLocationFilter: true,
        hasDepartmentFilter: true,
        hasAssetFilter: false,
        fetch: () => axios.get(`${API_URLS.employees}?limit=${REPORT_FETCH_LIMIT}`),
        mapRow: (e) => ({
            _assetId: null,
            _date: null,
            _locationId: e.locationId,
            _eventType: e.transferType,
            _departmentId: e.departmentId,
            id: e.id,
            employeeCode: e.employeeCode || '',
            employeeName: e.employeeName || '',
            email: e.email || '',
        }),
        columns: [
            { key: 'id', label: 'ID' },
            { key: 'employeeCode', label: 'Employee Code' },
            { key: 'employeeName', label: 'Name' },
            { key: 'email', label: 'Email' },
        ],
    },
];

// ============================================
// Filter helper
// ============================================
// Normalizes a date-ish value to a YYYY-MM-DD string for safe comparison.
function toDateOnly(value) {
    if (!value) return '';
    // If it's already YYYY-MM-DD (or starts with it), slice it.
    const s = String(value);
    if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(0, 10);
    // Otherwise try Date parsing.
    const d = new Date(s);
    if (isNaN(d.getTime())) return '';
    return d.toISOString().slice(0, 10);
}

function applyFilters(rows, filters) {
    const fromDate = filters.fromDate ? toDateOnly(filters.fromDate) : '';
    const toDate = filters.toDate ? toDateOnly(filters.toDate) : '';

    return rows.filter((row) => {
        // Date filter — rows without a date are excluded when either bound is set.
        if (fromDate || toDate) {
            const rowDate = toDateOnly(row._date);
            if (!rowDate) return false;
            if (fromDate && rowDate < fromDate) return false;
            if (toDate && rowDate > toDate) return false;
        }

        // Location filter — rows without a location are excluded when filter is set.
        if (filters.locationId) {
            if (String(row._locationId ?? '') !== String(filters.locationId)) return false;
        }

        // Department filter
        if (filters.departmentId) {
            if (String(row._departmentId ?? '') !== String(filters.departmentId)) return false;
        }

        // Asset filter
        if (filters.assetId) {
            if (String(row._assetId ?? '') !== String(filters.assetId)) return false;
        }

        // Event type filter
        if (filters.eventType) {
            if ((row._eventType ?? '') !== filters.eventType) return false;
        }

        return true;
    });
}

export default function Reports() {
    const [loadingKey, setLoadingKey] = useState(null);
    const [locations, setLocations] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [assets, setAssets] = useState([]);

    // Per-report filters state
    const [filters, setFilters] = useState({});
    const [openFilters, setOpenFilters] = useState({});

    // Load lookup data
    useEffect(() => {
        const load = async () => {
            try {
                const [l, d, a] = await Promise.all([
                    axios.get(API_URLS.locations),
                    axios.get(API_URLS.departments),
                    axios.get(`${API_URLS.assets}/all`),
                ]);
                setLocations(l.data.data || []);
                setDepartments(d.data.data || []);
                setAssets(a.data.data || []);
            } catch (err) {
                console.error('❌ Failed to load filter data:', err);
            }
        };
        load();
    }, []);

    const getFilter = (key, field) => filters[key]?.[field] || '';
    const setFilter = (key, field, value) => {
        setFilters((prev) => ({
            ...prev,
            [key]: { ...prev[key], [field]: value },
        }));
    };
    const clearFilters = (key) => {
        setFilters((prev) => ({ ...prev, [key]: {} }));
    };
    const toggleFilters = (key) => {
        setOpenFilters((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    const fetchAndMap = async (report) => {
        const res = await report.fetch();
        const raw = res.data.data || res.data || [];
        const mapped = raw.map(report.mapRow);
        const filtered = applyFilters(mapped, filters[report.key] || {});
        return filtered;
    };

    const handleExcel = async (report) => {
        try {
            setLoadingKey(`${report.key}_excel`);
            const rows = await fetchAndMap(report);
            // Strip internal fields (starting with _)
            const cleanRows = rows.map((r) => {
                const o = {};
                Object.keys(r).forEach((k) => { if (!k.startsWith('_')) o[k] = r[k]; });
                return o;
            });
            exportToExcel(cleanRows, report.title.replace(/\s+/g, '_'), report.title);
        } catch (err) {
            console.error('❌ Excel export error:', err);
            showAlert.error('Failed to export Excel: ' + err.message);
        } finally {
            setLoadingKey(null);
        }
    };

    const handlePDF = async (report) => {
        try {
            setLoadingKey(`${report.key}_pdf`);
            const rows = await fetchAndMap(report);
            exportToPDF({
                title: report.title,
                subtitle: report.subtitle,
                columns: report.columns,
                rows,
            });
        } catch (err) {
            console.error('❌ PDF export error:', err);
            showAlert.error('Failed to export PDF: ' + err.message);
        } finally {
            setLoadingKey(null);
        }
    };

    const countActiveFilters = (key) => {
        const f = filters[key] || {};
        return Object.values(f).filter((v) => v && v !== '').length;
    };

    return (
        <div style={styles.page}>
            <header style={styles.header}>
                <h1 style={styles.title}>Reports</h1>
                <p style={styles.subtitle}>
                    Download asset and module data as Excel (.xlsx) or PDF
                </p>
            </header>

            <div style={styles.grid}>
                {REPORTS.map((report) => {
                    const isExportingExcel = loadingKey === `${report.key}_excel`;
                    const isExportingPDF = loadingKey === `${report.key}_pdf`;
                    const isBusy = isExportingExcel || isExportingPDF;
                    const filterCount = countActiveFilters(report.key);
                    const isFiltersOpen = openFilters[report.key];

                    const showAnyFilter =
                        report.hasDateFilter ||
                        report.hasLocationFilter ||
                        report.hasDepartmentFilter ||
                        report.hasAssetFilter ||
                        report.hasEventTypeFilter;

                    return (
                        <div key={report.key} style={styles.card}>
                            {/* Card header */}
                            <div style={styles.cardHeader}>
                                <span
                                    style={{
                                        ...styles.icon,
                                        backgroundColor: `${report.color}20`,
                                        color: report.color,
                                    }}
                                >
                                    {report.icon}
                                </span>
                                <div style={{ flex: 1 }}>
                                    <div style={styles.cardTitle}>{report.title}</div>
                                    <div style={styles.cardSubtitle}>{report.subtitle}</div>
                                </div>
                                {showAnyFilter && (
                                    <button
                                        onClick={() => toggleFilters(report.key)}
                                        style={{
                                            ...styles.filterToggle,
                                            ...(filterCount > 0 ? styles.filterToggleActive : {}),
                                        }}
                                        title="Filters"
                                    >
                                        ⚙️ {filterCount > 0 ? `(${filterCount})` : ''}
                                    </button>
                                )}
                            </div>

                            {/* Filters panel */}
                            {isFiltersOpen && showAnyFilter && (
                                <div style={styles.filtersPanel}>
                                    <div style={styles.filtersHeader}>
                                        <span style={styles.filtersTitle}>Filters</span>
                                        {filterCount > 0 && (
                                            <button
                                                onClick={() => clearFilters(report.key)}
                                                style={styles.clearBtn}
                                            >
                                                Clear
                                            </button>
                                        )}
                                    </div>

                                    {/* Date range */}
                                    {report.hasDateFilter && (
                                        <div style={styles.filterRow}>
                                            <div style={styles.filterField}>
                                                <label style={styles.filterLabel}>From</label>
                                                <input
                                                    type="date"
                                                    value={getFilter(report.key, 'fromDate')}
                                                    onChange={(e) =>
                                                        setFilter(report.key, 'fromDate', e.target.value)
                                                    }
                                                    style={styles.filterInput}
                                                />
                                            </div>
                                            <div style={styles.filterField}>
                                                <label style={styles.filterLabel}>To</label>
                                                <input
                                                    type="date"
                                                    value={getFilter(report.key, 'toDate')}
                                                    onChange={(e) =>
                                                        setFilter(report.key, 'toDate', e.target.value)
                                                    }
                                                    style={styles.filterInput}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    {/* Location */}
                                    {report.hasLocationFilter && (
                                        <div style={styles.filterField}>
                                            <label style={styles.filterLabel}>Location</label>
                                            <select
                                                value={getFilter(report.key, 'locationId')}
                                                onChange={(e) =>
                                                    setFilter(report.key, 'locationId', e.target.value)
                                                }
                                                style={styles.filterInput}
                                            >
                                                <option value="">All Locations</option>
                                                {locations.map((l) => (
                                                    <option key={l.id} value={l.id}>
                                                        {l.locationName}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    )}

                                    {/* Department */}
                                    {report.hasDepartmentFilter && (
                                        <div style={styles.filterField}>
                                            <label style={styles.filterLabel}>Department</label>
                                            <select
                                                value={getFilter(report.key, 'departmentId')}
                                                onChange={(e) =>
                                                    setFilter(report.key, 'departmentId', e.target.value)
                                                }
                                                style={styles.filterInput}
                                            >
                                                <option value="">All Departments</option>
                                                {departments.map((d) => (
                                                    <option key={d.id} value={d.id}>
                                                        {d.deptName}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    )}

                                    {/* Asset */}
                                    {report.hasAssetFilter && (
                                        <div style={styles.filterField}>
                                            <label style={styles.filterLabel}>Asset</label>
                                            <select
                                                value={getFilter(report.key, 'assetId')}
                                                onChange={(e) =>
                                                    setFilter(report.key, 'assetId', e.target.value)
                                                }
                                                style={styles.filterInput}
                                            >
                                                <option value="">All Assets</option>
                                                {assets.map((a) => (
                                                    <option key={a.id} value={a.id}>
                                                        {a.assetID} — {a.brand || ''} {a.model || ''}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    )}

                                    {/* Event Type — moved INSIDE the panel */}
                                    {report.hasEventTypeFilter && (
                                        <div style={styles.filterField}>
                                            <label style={styles.filterLabel}>Event Type</label>
                                            <select
                                                value={getFilter(report.key, 'eventType')}
                                                onChange={(e) =>
                                                    setFilter(report.key, 'eventType', e.target.value)
                                                }
                                                style={styles.filterInput}
                                            >
                                                <option value="">All Events</option>
                                                <option value="Transfer">Transfer</option>
                                                <option value="Write Off">Write Off</option>
                                                <option value="Repair Service">Repair Service</option>
                                                <option value="Idle">Idle</option>
                                                <option value="In-use">In-use</option>
                                                <option value="Spares">Spares</option>
                                            </select>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Action buttons */}
                            <div style={styles.actions}>
                                <button
                                    onClick={() => handleExcel(report)}
                                    disabled={isBusy}
                                    style={{
                                        ...styles.btn,
                                        ...styles.btnExcel,
                                        ...(isBusy ? styles.btnDisabled : {}),
                                    }}
                                >
                                    {isExportingExcel ? '⏳ ...' : '📊 Excel'}
                                </button>
                                <button
                                    onClick={() => handlePDF(report)}
                                    disabled={isBusy}
                                    style={{
                                        ...styles.btn,
                                        ...styles.btnPDF,
                                        ...(isBusy ? styles.btnDisabled : {}),
                                    }}
                                >
                                    {isExportingPDF ? '⏳ ...' : '📄 PDF'}
                                </button>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

const styles = {
    page: { padding: '24px', flex: 1 },
    header: { marginBottom: '24px' },
    title: { margin: 0, fontSize: '28px', color: '#0f172a' },
    subtitle: { margin: '8px 0 0', color: '#475569' },
    grid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
        gap: 20,
    },
    card: {
        backgroundColor: '#ffffff',
        borderRadius: 14,
        padding: 20,
        boxShadow: '0 4px 10px rgba(15, 23, 42, 0.06)',
        border: '1px solid #e2e8f0',
        display: 'flex',
        flexDirection: 'column',
        gap: 14,
    },
    cardHeader: { display: 'flex', alignItems: 'center', gap: 12 },
    icon: {
        width: 44,
        height: 44,
        borderRadius: 12,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: 20,
        flexShrink: 0,
    },
    cardTitle: { fontSize: 16, fontWeight: 700, color: '#0f172a' },
    cardSubtitle: { fontSize: 12, color: '#64748b', marginTop: 2 },
    filterToggle: {
        padding: '6px 12px',
        borderRadius: 8,
        border: '1px solid #cbd5e1',
        backgroundColor: '#fff',
        cursor: 'pointer',
        fontSize: 13,
        fontWeight: 600,
        color: '#475569',
    },
    filterToggleActive: {
        borderColor: '#2563eb',
        backgroundColor: '#eff6ff',
        color: '#1e40af',
    },
    filtersPanel: {
        backgroundColor: '#f8fafc',
        borderRadius: 10,
        padding: 14,
        border: '1px solid #e2e8f0',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
    },
    filtersHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    filtersTitle: {
        fontSize: 12,
        fontWeight: 700,
        color: '#334155',
        textTransform: 'uppercase',
        letterSpacing: '0.04em',
    },
    clearBtn: {
        padding: '4px 10px',
        borderRadius: 6,
        border: '1px solid #fecaca',
        backgroundColor: '#fef2f2',
        color: '#991b1b',
        cursor: 'pointer',
        fontSize: 11,
        fontWeight: 600,
    },
    filterRow: { display: 'flex', gap: 10 },
    filterField: { display: 'flex', flexDirection: 'column', gap: 4, flex: 1 },
    filterLabel: { fontSize: 11, fontWeight: 600, color: '#64748b' },
    filterInput: {
        padding: '8px 10px',
        borderRadius: 8,
        border: '1px solid #d1d5db',
        fontSize: 13,
        outline: 'none',
        backgroundColor: '#fff',
        boxSizing: 'border-box',
        width: '100%',
    },
    actions: { display: 'flex', gap: 10 },
    btn: {
        flex: 1,
        padding: '10px 14px',
        borderRadius: 8,
        border: 'none',
        fontWeight: 600,
        fontSize: 13,
        cursor: 'pointer',
    },
    btnExcel: { backgroundColor: '#059669', color: '#fff' },
    btnPDF: { backgroundColor: '#dc2626', color: '#fff' },
    btnDisabled: { opacity: 0.6, cursor: 'not-allowed' },
};