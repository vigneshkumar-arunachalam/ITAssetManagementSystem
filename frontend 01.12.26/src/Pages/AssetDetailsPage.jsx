import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAssets } from '../context/AssetContext';
import axios from 'axios';               // ✅ ADD THIS
import API_URLS from '../config/api';    // ✅ ADD THIS
import * as XLSX from 'xlsx';
import { showAlert } from '../utils/swalService';

export default function AssetDetailsPage() {
  const {
    deleteAsset,
    bulkDeleteAssets
  } = useAssets();

  const [inventory, setInventory] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });
  const [filterOptions, setFilterOptions] = useState({ assetTypes: [], locations: [], departments: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [assetTypeFilter, setAssetTypeFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [selectedAssetIds, setSelectedAssetIds] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 25;
  const [isDeleting, setIsDeleting] = useState(false);
  const [showInactive, setShowInactive] = useState(false);
  const navigate = useNavigate();
  const [isUploading, setIsUploading] = useState(false);

  const requestAssets = useCallback(async (signal) => {
    const response = await axios.get(API_URLS.assets, {
      params: {
        page: currentPage,
        limit: itemsPerPage,
        search: debouncedSearch,
        assetType: assetTypeFilter,
        location: locationFilter,
        department: departmentFilter,
        showInactive
      },
      signal
    });

    if (!response.data.success) {
      throw new Error(response.data.message || 'Failed to fetch assets');
    }

    return response.data;
  }, [assetTypeFilter, currentPage, debouncedSearch, departmentFilter, itemsPerPage, locationFilter, showInactive]);

  const loadAssets = useCallback(async () => {
    try {
      setLoading(true);
      const response = await requestAssets();
      setInventory(response.data || []);
      setPagination(response.pagination || { total: 0, totalPages: 1 });
      setError(null);
    } catch (err) {
      console.error('Error fetching assets:', err);
      setError(err.response?.data?.message || err.message || 'Failed to fetch assets');
    } finally {
      setLoading(false);
    }
  }, [requestAssets]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
      setCurrentPage(1);
    }, 250);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  useEffect(() => {
    const controller = new AbortController();

    requestAssets(controller.signal)
      .then((response) => {
        setInventory(response.data || []);
        setPagination(response.pagination || { total: 0, totalPages: 1 });
        setError(null);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        console.error('Error fetching assets:', err);
        setError(err.response?.data?.message || err.message || 'Failed to fetch assets');
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [requestAssets]);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      axios.get(API_URLS.assettypes, { signal: controller.signal }),
      axios.get(API_URLS.locations, { signal: controller.signal }),
      axios.get(API_URLS.departments, { signal: controller.signal })
    ])
      .then(([types, locations, departments]) => {
        setFilterOptions({
          assetTypes: types.data.data || [],
          locations: locations.data.data || [],
          departments: departments.data.data || []
        });
      })
      .catch((err) => {
        if (!controller.signal.aborted) {
          console.error('Error fetching asset filters:', err);
          setError(err.response?.data?.message || err.message || 'Failed to fetch asset filters');
        }
      });

    return () => controller.abort();
  }, []);

  const filteredAssets = inventory;
  const totalPages = Math.max(pagination.totalPages || 1, 1);
  const displayedPage = Math.min(currentPage, totalPages);

  const allFilteredSelected =
    filteredAssets.length > 0 && filteredAssets.every((asset) => selectedAssetIds.includes(asset.id));

  const toggleAssetSelection = (assetId) => {
    setSelectedAssetIds((prev) =>
      prev.includes(assetId) ? prev.filter((id) => id !== assetId) : [...prev, assetId]
    );
  };

  const toggleSelectAll = () => {
    const filteredIds = filteredAssets.map((asset) => asset.id);

    if (allFilteredSelected) {
      setSelectedAssetIds((prev) => prev.filter((id) => !filteredIds.includes(id)));
      return;
    }

    setSelectedAssetIds((prev) => {
      const next = new Set(prev);
      filteredIds.forEach((id) => next.add(id));
      return [...next];
    });
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setIsUploading(true);

    try {
      const response = await axios.post(`${API_URLS.base}/assets/bulk-upload`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (response.data.success) {
        console.log("Upload result errors:", response.data.errors);
        showAlert.error(response.data.message);
        await loadAssets();
      } else {
        showAlert.error(response.data.message || 'Upload failed');
      }
    } catch (err) {
      console.error(err);
      showAlert.error(err.response?.data?.message || 'Error uploading file');
    } finally {
      setIsUploading(false);
      e.target.value = null; // Reset input
    }
  };

  const handleBulkAction = async (action) => {
    if (selectedAssetIds.length === 0) return;

    // ✅ Handle DELETE separately (stays on this page)
    if (action === 'delete') {
      const confirmDelete = window.confirm(
        `Are you sure you want to delete ${selectedAssetIds.length} asset(s)?`
      );
      if (!confirmDelete) return;

      setIsDeleting(true);
      const result = await bulkDeleteAssets(selectedAssetIds);
      setIsDeleting(false);

      if (result.success) {
        setSelectedAssetIds([]);
        await loadAssets();
        showAlert.success(`${result.deletedCount} asset(s) deleted successfully`);
      } else {
        showAlert.error(result.error || 'Failed to delete assets');
      }
      return;
    }

    // ✅ Build query with selected asset IDs
    const query = new URLSearchParams({
      selected: selectedAssetIds.join(','),
    }).toString();

    // ✅ Navigate to the correct flow
    switch (action) {
      case 'transfer':
        navigate(`/asset-transfers/new?${query}`);
        break;
      case 'writeoff':
        navigate(`/write-off/new?${query}`);
        break;
      case 'repairservice':
        navigate(`/repair-service/new?${query}`);
        break;
      case 'spares':
        navigate(`/spares/new?${query}`);
        break;
      case 'idle':
        navigate(`/idle/new?${query}`);
        break;
      case 'inuse':
        navigate(`/in-use/new?${query}`);
        break;
      default:
        console.warn('Unknown bulk action:', action);
    }
  };

  const handleDelete = async (id) => {
    const confirmDelete = window.confirm('Are you sure you want to delete this asset?');
    if (!confirmDelete) return;

    setIsDeleting(true);
    const result = await deleteAsset(id);
    setIsDeleting(false);

    if (result.success) {
      await loadAssets();
      showAlert.success('Asset deleted successfully');
    } else {
      showAlert.error(result.error || 'Failed to delete asset');
    }
  };

  const handleSearch = (value) => {
    setLoading(true);
    setSearchTerm(value);
  };

  // Handle page change
  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setLoading(true);
      setCurrentPage(newPage);
    }
  };
  // report download

  const formatAssetDate = (val) => {
    if (!val) return '-';
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? String(val).slice(0, 10) : d.toISOString().slice(0, 10);
  };

  const ASSET_EXPORT_COLUMNS = [
    { key: 'sno', label: 'S.No', defaultSelected: true, getValue: (_, idx) => idx + 1 },
    { key: 'assetID', label: 'Asset ID', defaultSelected: true, getValue: (a) => a.assetID || '-' },
    { key: 'assetType', label: 'Asset Type', defaultSelected: true, getValue: (a) => a.assetType?.assetTypeName || '-' },
    { key: 'brand', label: 'Brand', defaultSelected: true, getValue: (a) => a.brand || '-' },
    { key: 'model', label: 'Model', defaultSelected: true, getValue: (a) => a.model || '-' },
    { key: 'serialNumber', label: 'Serial Number', defaultSelected: true, getValue: (a) => a.serialNumber || '-' },
    { key: 'assetDescription', label: 'Description', defaultSelected: true, getValue: (a) => a.assetDescription || '-' },
    { key: 'status', label: 'Status', defaultSelected: true, getValue: (a) => a.assetStatus?.assetstatusName || '-' },
    { key: 'condition', label: 'Condition', defaultSelected: true, getValue: (a) => a.assetCondition?.assetconditionName || '-' },
    { key: 'usageType', label: 'Usage Type', defaultSelected: true, getValue: (a) => a.usageType || '-' },
    { key: 'usageTypeDescription', label: 'Usage Type Description', defaultSelected: true, getValue: (a) => a.usageTypeDescription || '-' },
    { key: 'employeecode', label: 'Employee Code', defaultSelected: true, getValue: (a) => a.employeecode || '-' },
    { key: 'assignedEmployee', label: 'Assigned Employee', defaultSelected: true, getValue: (a) => a.assignedEmployee?.employeeName || '-' },
    { key: 'location', label: 'Location', defaultSelected: true, getValue: (a) => a.location?.locationName || '-' },
    { key: 'department', label: 'Department', defaultSelected: true, getValue: (a) => a.department?.deptName || '-' },
    { key: 'vendor', label: 'Vendor', defaultSelected: true, getValue: (a) => a.vendor?.vendorName || '-' },
    { key: 'PONumber', label: 'PO Number', defaultSelected: true, getValue: (a) => a.PONumber || '-' },
    { key: 'assetPurchaseDate', label: 'Purchase Date', defaultSelected: true, getValue: (a) => formatAssetDate(a.assetPurchaseDate) },
    { key: 'assetInstallationDate', label: 'Installation Date', defaultSelected: true, getValue: (a) => formatAssetDate(a.assetInstallationDate) },
    { key: 'assetInstalledBy', label: 'Installed By', defaultSelected: true, getValue: (a) => a.assetInstalledBy || '-' },
    { key: 'warrantystartdate', label: 'Warranty Start Date', defaultSelected: true, getValue: (a) => formatAssetDate(a.warrantystartdate) },
    { key: 'warrantyenddate', label: 'Warranty End Date', defaultSelected: true, getValue: (a) => formatAssetDate(a.warrantyenddate) },
    { key: 'warrantyStatus', label: 'Warranty Status', defaultSelected: true, getValue: (a) => a.warrantyStatus?.warrantystatusName || '-' },
    { key: 'unitprice', label: 'Unit Price', defaultSelected: true, getValue: (a) => a.unitprice ?? 0 },
    { key: 'GSTvalue', label: 'GST Value', defaultSelected: true, getValue: (a) => a.GSTvalue ?? 0 },
    { key: 'totalcost', label: 'Total Cost', defaultSelected: true, getValue: (a) => a.totalcost ?? 0 },
    { key: 'assetage', label: 'Asset Age', defaultSelected: true, getValue: (a) => a.assetage ?? '-' },
    { key: 'processor', label: 'Processor', defaultSelected: true, getValue: (a) => a.processor || '-' },
    { key: 'RAM', label: 'RAM', defaultSelected: true, getValue: (a) => a.RAM || '-' },
    { key: 'HDD', label: 'HDD', defaultSelected: true, getValue: (a) => a.HDD || '-' },
    { key: 'storage', label: 'Storage', defaultSelected: true, getValue: (a) => a.storage || '-' },
    { key: 'Monitor', label: 'Monitor', defaultSelected: true, getValue: (a) => a.Monitor ?? '-' },
    { key: 'OS', label: 'OS', defaultSelected: true, getValue: (a) => a.OS || '-' },
    { key: 'remarks', label: 'Remarks', defaultSelected: true, getValue: (a) => a.remarks || '-' },
    { key: 'isActive', label: 'Active', defaultSelected: true, getValue: (a) => (a.isActive ? 'Yes' : 'No') },
    { key: 'createdAt', label: 'Created Date', defaultSelected: true, getValue: (a) => formatAssetDate(a.createdAt) },
  ];

  const [isExporting, setIsExporting] = useState(false);

  const handleExportAssets = async () => {
    if (isExporting) return;
    setIsExporting(true);

    try {
      const response = await axios.get(API_URLS.getAssetReports, {
        params: {
          isExport: 'true',
          search: undefined,
          status: undefined,
          location: locationFilter || undefined,
          department: departmentFilter || undefined,
          assetType: assetTypeFilter || undefined,
          showInactive: showInactive ? 'true' : 'false',
        },
      });

      const allAssets = response.data?.data ?? [];
      if (!Array.isArray(allAssets) || allAssets.length === 0) {
        showAlert.warning('No assets found to export.');
        return;
      }

      const activeCols = ASSET_EXPORT_COLUMNS.filter((c) => c.defaultSelected !== false);

      const assetRows = allAssets.map((asset, idx) => {
        const row = {};
        activeCols.forEach((col) => {
          row[col.label] = col.getValue(asset, idx);
        });
        return row;
      });

      const countBy = (keyFn) => {
        const map = {};
        allAssets.forEach((item) => {
          const k = keyFn(item) || 'Unspecified';
          map[k] = (map[k] || 0) + 1;
        });
        return Object.entries(map).map(([Metric, Count]) => ({ Metric, Count }));
      };

      const summaryRows = [
        { Group: 'OVERALL', Metric: 'Total Exported Assets', Count: allAssets.length },
        { Group: '', Metric: '', Count: '' },
        ...countBy((a) => a.assetType?.assetTypeName).map((r) => ({ Group: 'By Asset Type', ...r })),
        { Group: '', Metric: '', Count: '' },
        ...countBy((a) => a.assetStatus?.assetstatusName).map((r) => ({ Group: 'By Status', ...r })),
        { Group: '', Metric: '', Count: '' },
        ...countBy((a) => a.location?.locationName).map((r) => ({ Group: 'By Location', ...r })),
      ];

      const workbook = XLSX.utils.book_new();
      const assetSheet = XLSX.utils.json_to_sheet(assetRows);

      assetSheet['!cols'] = activeCols.map((col) => {
        const maxLen = assetRows.reduce((max, r) => {
          const len = String(r[col.label] ?? '').length;
          return len > max ? len : max;
        }, col.label.length);
        return { wch: Math.min(Math.max(maxLen + 3, 10), 40) };
      });

      const summarySheet = XLSX.utils.json_to_sheet(summaryRows);
      summarySheet['!cols'] = [{ wch: 20 }, { wch: 28 }, { wch: 12 }];

      XLSX.utils.book_append_sheet(workbook, assetSheet, 'Assets');
      XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

      XLSX.writeFile(workbook, `Asset_Master_Report_${new Date().toISOString().slice(0, 10)}.xlsx`);
    } catch (err) {
      console.error('Asset export failed:', err);
      showAlert.error('Failed to export Asset Master report.');
    } finally {
      setIsExporting(false);
    }
  };

  if (loading && inventory.length === 0) {
    return (
      <div className="data-list-page" style={styles.page}>
        <div style={styles.loadingContainer}>
          <h2>Loading assets...</h2>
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
          <button onClick={loadAssets} style={styles.retryButton}>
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

          <h1 style={styles.title}>Asset Details</h1>
          <p style={styles.subtitle}>{pagination.total} record(s)</p>
        </div>

        {/* ✅ Fixed Header Actions (Removed duplicate search bar) */}
        <div style={styles.headerActions}>
          <input
            className="list-search"
            type="text"
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search by Asset ID, Brand, Model..."
            style={styles.searchInput}
          />
          <div style={styles.filterRow}>
            <select
              aria-label="Filter by asset type"
              value={assetTypeFilter}
              onChange={(e) => {
                setLoading(true);
                setAssetTypeFilter(e.target.value);
                setCurrentPage(1);
              }}
              style={styles.filterSelect}
            >
              <option value="">All Asset Types</option>
              {filterOptions.assetTypes.map((type) => <option key={type.id} value={type.id}>{type.assetTypeName}</option>)}
            </select>
            <select
              aria-label="Filter by location"
              value={locationFilter}
              onChange={(e) => {
                setLoading(true);
                setLocationFilter(e.target.value);
                setCurrentPage(1);
              }}
              style={styles.filterSelect}
            >
              <option value="">All Locations</option>
              {filterOptions.locations.map((location) => <option key={location.id} value={location.id}>{location.locationName}</option>)}
            </select>
            <select
              aria-label="Filter by department"
              value={departmentFilter}
              onChange={(e) => {
                setLoading(true);
                setDepartmentFilter(e.target.value);
                setCurrentPage(1);
              }}
              style={styles.filterSelect}
            >
              <option value="">All Departments</option>
              {filterOptions.departments.map((department) => <option key={department.id} value={department.id}>{department.deptName}</option>)}
            </select>
          </div>
          <label style={styles.checkboxLabel}>
            <input
              type="checkbox"
              checked={showInactive}
              onChange={(e) => {
                setLoading(true);
                setShowInactive(e.target.checked);
                setCurrentPage(1);
              }}
            />
            Show Inactive (Scrap)
          </label>
        </div>
      </header>

      <section className="list-page-card" style={styles.tableCard}>
        <div className="list-toolbar" style={styles.toolbar}>
          <button
            style={{
              ...styles.bulkButton,
              ...(selectedAssetIds.length === 0 || isDeleting ? styles.disabledButton : {}),
            }}
            disabled={selectedAssetIds.length === 0 || isDeleting}
            onClick={() => handleBulkAction('transfer')}
          >
            Asset Transfer
          </button>
          <button
            style={{
              ...styles.bulkButton,
              ...(selectedAssetIds.length === 0 || isDeleting ? styles.disabledButton : {}),
            }}
            disabled={selectedAssetIds.length === 0 || isDeleting}
            onClick={() => handleBulkAction('writeoff')}
          >
            Write Off
          </button>
          <button
            style={{
              ...styles.bulkButton,
              ...(selectedAssetIds.length === 0 || isDeleting ? styles.disabledButton : {}),
            }}
            disabled={selectedAssetIds.length === 0 || isDeleting}
            onClick={() => handleBulkAction('repairservice')}
          >
            Repair Service
          </button>
          <button
            style={{
              ...styles.bulkButton,
              ...(selectedAssetIds.length === 0 || isDeleting ? styles.disabledButton : {}),
            }}
            disabled={selectedAssetIds.length === 0 || isDeleting}
            onClick={() => handleBulkAction('spares')}
          >
            Spares
          </button>

          {/* ✅ NEW — Idle */}
          <button
            style={{
              ...styles.bulkButton,
              ...styles.idleButton,
              ...(selectedAssetIds.length === 0 || isDeleting ? styles.disabledButton : {}),
            }}
            disabled={selectedAssetIds.length === 0 || isDeleting}
            onClick={() => handleBulkAction('idle')}
          >
            Idle
          </button>

          {/* ✅ NEW — In-use */}
          <button
            style={{
              ...styles.bulkButton,
              ...styles.inUseButton,
              ...(selectedAssetIds.length === 0 || isDeleting ? styles.disabledButton : {}),
            }}
            disabled={selectedAssetIds.length === 0 || isDeleting}
            onClick={() => handleBulkAction('inuse')}
          >
            In-use
          </button>
          <div style={{ display: 'flex', gap: '10px' }}>
            {/* ✅ Hidden File Input */}
            <input
              type="file"
              accept=".csv"
              id="csv-upload"
              style={{ display: 'none' }}
              onChange={handleFileUpload}
            />

            {/* ✅ Upload Button
            <label htmlFor="csv-upload" style={styles.uploadButton}>
              {isUploading ? 'Uploading...' : '📁 Upload CSV'}
            </label> */}



            {/* Existing Add Button */}
            <button style={styles.addButton} onClick={() => navigate('/assetdetails/add')}>
              + Add Asset
            </button>

            <button

              style={{
                backgroundColor: '#11558c',
                color: '#ffffff',
                padding: '10px 18px',
                borderRadius: '10px',
                border: 'none',
                cursor: 'pointer',
              }}
              disabled={isExporting}
              onClick={handleExportAssets}
            >
              <i className="bi bi-download"></i>{' '}
              <span>{isExporting ? 'Exporting...' : 'Report'}</span>
            </button>



          </div>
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
                    aria-label="Select all visible assets"
                  />
                </th>
                <th style={{ textAlign: 'left' }}>Asset ID</th>
                <th style={{ textAlign: 'left' }}>Asset Type</th>
                <th style={{ textAlign: 'left' }}>Brand</th>
                <th style={{ textAlign: 'left' }}>Model</th>
                <th style={{ textAlign: 'left' }}>Serial Number</th>
                <th style={{ textAlign: 'left' }}>Location</th>
                <th style={{ textAlign: 'left' }}>Department</th>
                <th style={{ textAlign: 'left' }}>Status</th>
                <th style={{ textAlign: 'left' }}>Condition</th>
                <th style={{ textAlign: 'left' }}>Assigned To</th>
                <th style={{ textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredAssets.map((asset) => (
                <tr key={asset.id}>
                  <td style={styles.checkCell}>
                    <input
                      type="checkbox"
                      checked={selectedAssetIds.includes(asset.id)}
                      onChange={() => toggleAssetSelection(asset.id)}
                      aria-label={`Select ${asset.assetID}`}
                    />
                  </td>
                  <td style={{
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '200px'
                  }}>{asset.assetID}</td>
                  <td>{asset.assetType?.assetTypeName || 'N/A'}</td>
                  <td>{asset.brand || 'N/A'}</td>
                  <td>{asset.model || 'N/A'}</td>
                  <td style={{
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '200px'
                  }}>{asset.serialNumber || 'N/A'}</td>
                  <td style={{
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '200px'
                  }}>{asset.location?.locationName || 'N/A'}</td>
                  <td style={{
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '200px'
                  }}>{asset.department?.deptName || 'N/A'}</td>

                  {/* ✅ UPDATED STATUS BADGE LOGIC */}
                  <td>
                    <span style={{
                      ...styles.statusBadge,
                      backgroundColor: asset.assetstatusId === 18 ? '#dcfce7' : // InUse (Green)
                        asset.assetstatusId === 17 ? '#fef3c7' : // Idle (Yellow)
                          asset.assetstatusId === 16 ? '#fee2e2' : // Scrap (Red)
                            '#e5e7eb',                                // Fallback (Gray)
                      color: asset.assetstatusId === 18 ? '#166534' :
                        asset.assetstatusId === 17 ? '#92400e' :
                          asset.assetstatusId === 16 ? '#991b1b' :
                            '#374151'
                    }}>
                      {asset.assetStatus?.assetstatusName || 'N/A'}
                    </span>
                  </td>

                  <td>{asset.assetCondition?.assetconditionName || 'N/A'}</td>
                  <td style={{
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    maxWidth: '200px'
                  }}>{asset.assignedEmployee?.employeeName || 'Unassigned'}</td>
                  <td style={styles.actions}>
                    <button
                      title="Edit asset"
                      style={styles.actionButton}
                      onClick={() => navigate(`/assetdetails/edit/${asset.id}`)}
                    >
                      ✏️
                    </button>
                    <button
                      title="Delete asset"
                      style={{ ...styles.actionButton, ...styles.deleteButton }}
                      onClick={() => handleDelete(asset.id)}
                      disabled={isDeleting}
                    >
                      🗑️
                    </button>
                    <button
                      onClick={() => navigate(`/assets/${asset.id}/handover-form`)}
                      style={{ ...styles.actionButton, ...styles.deleteButton }}
                      title="Asset Hand Over Form"
                    >
                      📤
                    </button>

                    <button
                      onClick={() => navigate(`/assets/${asset.id}/takeover-form`)}
                      style={{ ...styles.actionButton, ...styles.deleteButton }}
                      title="Asset Take Over Form"
                    >
                      📋
                    </button>
                  </td>
                </tr>
              ))}
              {filteredAssets.length === 0 && (
                <tr>
                  <td colSpan="12" style={styles.emptyRow}>
                    No assets found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div style={styles.pagination}>
            <button
              onClick={() => handlePageChange(displayedPage - 1)}
              disabled={displayedPage === 1 || loading}
              style={{
                ...styles.pageButton,
                ...((displayedPage === 1 || loading) ? styles.pageButtonDisabled : {})
              }}
            >
              ⬅ Previous
            </button>
            <span style={styles.pageInfo}>
              Page <strong>{displayedPage}</strong> of <strong>{totalPages}</strong>
              ({pagination.total} records)
            </span>
            <button
              onClick={() => handlePageChange(displayedPage + 1)}
              disabled={displayedPage === totalPages || loading}
              style={{
                ...styles.pageButton,
                ...((displayedPage === totalPages || loading) ? styles.pageButtonDisabled : {})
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
  page: {
    padding: '24px',
    flex: 1,
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '16px',
    alignItems: 'center',
    marginBottom: '24px',
  },
  title: {
    margin: 0,
    fontSize: '28px',
    color: '#0f172a',
  },
  subtitle: {
    margin: '8px 0 0',
    color: '#475569',
  },
  headerActions: {
    display: 'flex',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: '8px',
    alignItems: 'center',
    minWidth: '0',
    maxWidth: 'none',
    flex: 1,
  },
  filterRow: {
    display: 'flex',
    flex: '2 1 390px',
    flexWrap: 'nowrap',
    gap: '8px',
  },
  filterSelect: {
    flex: '1 1 0',
    minWidth: '105px',
    padding: '9px 10px',
    borderRadius: '10px',
    border: '1px solid #cbd5e1',
    backgroundColor: '#fff',
    color: '#334155',
    boxSizing: 'border-box',
  },
  searchInput: {
    flex: '1 1 200px',
    width: 'auto',
    minWidth: '180px',
    padding: '10px 14px',
    borderRadius: '10px',
    border: '1px solid #cbd5e1',
    outline: 'none',
    boxSizing: 'border-box',
  },
  checkboxLabel: {
    display: 'flex',
    flex: '0 0 auto',
    alignItems: 'center',
    gap: '8px',
    fontSize: '13px',
    color: '#334155',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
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
    backgroundColor: '#1d4ed8',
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
  sectionTitle: {
    margin: 0,
    fontSize: '18px',
    color: '#0f172a',
  },
  addButton: {
    // backgroundColor: '#2563eb',
     backgroundColor: '#4a5565', 
    color: '#fff',
    padding: '10px 18px',
    borderRadius: '10px',
    border: 'none',
    cursor: 'pointer',
  },
  downloadButton: {
    backgroundColor: '#068344',
    color: '#fff',
    padding: '10px 18px',
    borderRadius: '10px',
    border: 'none',
    cursor: 'pointer',
  },
  tableWrapper: {
    overflowX: 'auto',
    fontSize: 'smaller',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    minWidth: '1100px',
  },
  checkCell: {
    width: '40px',
    textAlign: 'center',
  },
  actions: {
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
  emptyRow: {
    textAlign: 'center',
    padding: '20px 0',
    color: '#64748b',
  },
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
  statusBadge: {
    padding: '4px 12px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: 500,
    display: 'inline-block',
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
  pageInfo: {
    fontSize: '14px',
    color: '#475569',
  },
  idleButton: {
    backgroundColor: '#6b7280',    // gray
  },
  inUseButton: {
    backgroundColor: '#059669',    // green
  },
  handoverBtn: {
    padding: '6px 10px',
    borderRadius: 8,
    border: '1px solid #c7d2fe',
    backgroundColor: '#fff',
    color: '#4338ca',
    cursor: 'pointer',
    fontSize: 13,
  },
  uploadButton: {
    backgroundColor: '#e0e7ff',
    color: '#4338ca',
    padding: '10px 18px',
    borderRadius: '10px',
    border: '1px solid #c7d2fe',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: '14px',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px'
  },

};

// Add animation keyframes
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;
document.head.appendChild(styleSheet);