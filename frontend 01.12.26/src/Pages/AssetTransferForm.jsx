import { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAssetTransfers } from '../context/AssetTransferContext';
import axios from 'axios';
import API_URLS from '../config/api';
import SearchableDropdown from '../Components/SearchableDropdown';
import { showAlert, showBatchResult } from '../utils/swalService';

export default function AssetTransferForm() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addTransfer, updateTransfer, getTransferById } = useAssetTransfers();
  const isEditing = !!id;

  const selectedIdsParam = searchParams.get('selected');
  const typeFromUrl = searchParams.get('type') || 'Transfer';
  const selectedIds = useMemo(
    () => selectedIdsParam
      ? selectedIdsParam.split(',').map(s => s.trim()).filter(Boolean)
      : [],
    [selectedIdsParam]
  );
  const isBulkMode = !isEditing && selectedIds.length > 0;

  const [loading, setLoading] = useState(false);
  const [masterLoading, setMasterLoading] = useState(true);
  const [assets, setAssets] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [locations, setLocations] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [conditions, setConditions] = useState([]);
  const [selectedAssets, setSelectedAssets] = useState([]);

  const [formData, setFormData] = useState({
    assetId: '',
    assetName: '',
    transferDate: new Date().toISOString().split('T')[0],
    transferType: typeFromUrl,          // silent — from URL or default
    sourceDepartmentId: '',             // silent — from asset
    newEmployeeCode: '',
    newLocationId: '',
    newDepartmentId: '',
    assetConditionId: '',
    remarks: ''
  });

  // Load master data
  useEffect(() => {
    const load = async () => {
      try {
        const [a, e, l, d, c] = await Promise.all([
          isBulkMode
            ? Promise.all(
              selectedIds.map(assetId =>
                axios.get(`${API_URLS.assets}/${encodeURIComponent(assetId)}`)
              )
            )
            : axios.get(`${API_URLS.assets}/all`),
          axios.get(API_URLS.employeesDropdown),
          axios.get(API_URLS.locations),
          axios.get(API_URLS.departments),
          axios.get(API_URLS.assetconditions)
        ]);
        setAssets(
          isBulkMode
            ? a.map(response => response.data.data).filter(Boolean)
            : a.data.data || []
        );
        setEmployees(e.data.data || []);
        setLocations(l.data.data || []);
        setDepartments(d.data.data || []);
        setConditions(c.data.data || []);
      } catch (err) {
        console.error('❌ Failed to load master data:', err);
        // alert('Failed to load master data');
      } finally {
        setMasterLoading(false);
      }
    };
    load();
  }, [isBulkMode, selectedIds]);

  // Prefill from URL-selected assets
  useEffect(() => {
    if (!isBulkMode || assets.length === 0) return;

    const chosen = assets.filter(a => selectedIds.includes(String(a.id)));
    if (chosen.length === 0) return;

    setSelectedAssets(chosen);

    const first = chosen[0];
    setFormData(prev => ({
      ...prev,
      assetId: String(first.id),
      assetName: `${first.brand || ''} ${first.model || ''}`.trim() || first.assetID,
      sourceDepartmentId: first.departmentId ? String(first.departmentId) : ''
    }));
  }, [assets, isBulkMode, selectedIds]);

  // Load existing transfer in edit mode
  useEffect(() => {
    if (isEditing) {
      (async () => {
        const res = await getTransferById(id);
        if (res.success) {
          const t = res.data;
          setFormData({
            assetId: t.assetId || '',
            assetName: t.assetName || '',
            transferDate: t.transferDate || new Date().toISOString().split('T')[0],
            transferType: t.transferType || 'Transfer',
            sourceDepartmentId: t.sourceDepartmentId || t.asset?.departmentId || '',
            newEmployeeCode: t.newEmployeeCode || '',
            newLocationId: t.newLocationId ? String(t.newLocationId) : '',
            newDepartmentId: t.newDepartmentId ? String(t.newDepartmentId) : '',
            assetConditionId: t.assetConditionId || '',
            remarks: t.remarks || ''
          });
          if (t.asset) setSelectedAssets([t.asset]);
        }
      })();
    }
  }, [id, isEditing, getTransferById]);

  const handleAssetChange = (e, selectedOption = null) => {
    const assetId = selectedOption?.value || e.target.value;
    const asset = assets.find(a => String(a.id) === String(assetId));

    if (!asset) {
      setFormData(prev => ({
        ...prev,
        assetId,
        assetName: '',
        sourceDepartmentId: '',
        newEmployeeCode: '',
        newLocationId: '',
        newDepartmentId: '',
        assetConditionId: ''
      }));
      setSelectedAssets([]);
      return;
    }

    setSelectedAssets([asset]);
    setFormData(prev => ({
      ...prev,
      assetId,
      assetName: `${asset.brand || ''} ${asset.model || ''}`.trim() || asset.assetID,
      sourceDepartmentId: asset.departmentId ? String(asset.departmentId) : '',
      newEmployeeCode: '',
      newLocationId: '',
      newDepartmentId: '',
      assetConditionId: ''
    }));
  };

  const handleNewEmployeeChange = async (e, selectedOption = null) => {
    const code = selectedOption?.value || e.target.value;

    if (!code) {
      setFormData(prev => ({
        ...prev,
        newEmployeeCode: '',
        newLocationId: '',
        newDepartmentId: ''
      }));
      return;
    }

    setFormData(prev => ({ ...prev, newEmployeeCode: code }));

    try {
      const res = await axios.get(`${API_URLS.employees}/code/${code}`);
      if (res.data.success) {
        const emp = res.data.data;
        setFormData(prev => ({
          ...prev,
          newEmployeeCode: code,
          newLocationId: emp.locationId ? String(emp.locationId) : '',
          newDepartmentId: emp.departmentId ? String(emp.departmentId) : ''
        }));
      }
    } catch (err) {
      console.error('❌ Failed to fetch employee details:', err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.transferDate) {

      showAlert.warning('Transfer date is required');
      return;
    }

    const basePayload = {
      assetName: formData.assetName || null,
      transferDate: formData.transferDate,
      transferType: formData.transferType || 'Transfer',
      sourceDepartmentId: formData.sourceDepartmentId || null,
      newDepartmentId: formData.newDepartmentId || null,
      newEmployeeCode: formData.newEmployeeCode || null,
      newLocationId: formData.newLocationId || null,
      assetConditionId: formData.assetConditionId || null,
      remarks: formData.remarks || null,
      status: 'Completed'
    };

    setLoading(true);

    // Bulk mode
    if (isBulkMode && selectedAssets.length > 0 && !isEditing) {
      let successCount = 0;
      let failCount = 0;

      for (const asset of selectedAssets) {
        const payload = { ...basePayload, assetId: asset.id };
        const res = await addTransfer(payload);
        if (res.success) successCount++;
        else failCount++;
      }

      setLoading(false);
      // alert(`✅ ${successCount} transfer(s) created${failCount ? `, ❌ ${failCount} failed` : ''}`);

      showBatchResult('asset transfer', successCount, failCount);
      navigate('/asset-transfers');
      return;
    }

    // Single mode
    if (!formData.assetId) {
      setLoading(false);
      showAlert.warning('Please select an asset');
      return;
    }

    const payload = { ...basePayload, assetId: parseInt(formData.assetId, 10) };
    const res = isEditing
      ? await updateTransfer(id, payload)
      : await addTransfer(payload);

    setLoading(false);

    if (res.success) {
      showAlert.success(isEditing ? '✅ Transfer updated' : '✅ Transfer created');
      navigate('/asset-transfers');
    } else {
      showAlert.error(res.error || 'Failed to save transfer');
    }
  };

  if (masterLoading) {
    return <div style={{ padding: 40, textAlign: 'center' }}>Loading...</div>;
  }

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>
        {isEditing
          ? '✏️ Edit Transfer'
          : isBulkMode
            ? `➕ Transfer ${selectedAssets.length} Asset(s)`
            : '➕ Add Asset Transfer'}
      </h1>

      {isBulkMode && selectedAssets.length > 0 && (
        <div style={styles.banner}>
          ℹ️ {selectedAssets.length} asset(s) selected
        </div>
      )}

      <form onSubmit={handleSubmit} style={styles.form}>

        {/* ========== Section 1: Asset + Transfer Date ========== */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>
            {isBulkMode ? `Selected Asset(s) (${selectedAssets.length})` : 'Asset'}
          </h2>

          {/* Manual picker — only in non-bulk, non-edit mode */}
          {!isBulkMode && !isEditing && (
            <div style={styles.grid}>
              <SearchableDropdown
                label="Asset *"
                placeholder="Search asset by ID, brand, model..."
                value={formData.assetId}
                onChange={handleAssetChange}
                options={assets.map(a => ({
                  value: a.id,
                  label: `${a.assetID} — ${a.brand || ''} ${a.model || ''}`.trim(),
                  subLabel: a.serialNumber || ''
                }))}
                searchKeys={['label', 'subLabel']}
                style={{ name: 'assetId' }}
              />
            </div>
          )}

          {/* Bulk — read-only asset cards */}
          {isBulkMode && (
            <div style={styles.assetList}>
              {selectedAssets.map(a => (
                <div key={a.id} style={styles.assetCard}>
                  <div><strong>{a.assetID}</strong></div>
                  <div style={styles.assetMeta}>
                    {a.brand || ''} {a.model || ''} · SN: {a.serialNumber || '—'}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Edit mode — show the single asset */}
          {isEditing && selectedAssets.length > 0 && (
            <div style={styles.assetList}>
              {selectedAssets.map(a => (
                <div key={a.id} style={styles.assetCard}>
                  <div><strong>{a.assetID || formData.assetName}</strong></div>
                  <div style={styles.assetMeta}>
                    {a.brand || ''} {a.model || ''} · SN: {a.serialNumber || '—'}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div style={styles.grid}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Transfer Date *</label>
              <input
                type="date"
                name="transferDate"
                value={formData.transferDate}
                onChange={handleChange}
                style={styles.input}
                required
              />
            </div>
          </div>
        </section>

        {/* ========== Section 2: New Custodian ========== */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>New Custodian</h2>
          <div style={styles.grid}>
            <SearchableDropdown
              label="New Employee"
              placeholder="Search employee by name or code..."
              value={formData.newEmployeeCode}
              onChange={handleNewEmployeeChange}
              options={employees.map(emp => ({
                value: emp.employeeCode,
                label: `${emp.employeeName} (${emp.employeeCode})`,
                subLabel: emp.email
              }))}
              searchKeys={['label', 'value']}
              style={{ name: 'newEmployeeCode' }}
            />
            <div style={styles.formGroup}>
              <label style={styles.label}>New Location</label>
              <select
                name="newLocationId"
                value={String(formData.newLocationId || '')}
                onChange={handleChange}
                style={styles.select}
              >
                <option value="">Select Location</option>
                {locations.map(l => (
                  <option key={l.id} value={String(l.id)}>
                    {l.locationName} {l.locationShortName ? `(${l.locationShortName})` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>New Department</label>
              <select
                name="newDepartmentId"
                value={String(formData.newDepartmentId || '')}
                onChange={handleChange}
                style={styles.select}
              >
                <option value="">Select Department</option>
                {departments.map(d => (
                  <option key={d.id} value={String(d.id)}>
                    {d.deptName} {d.departmentShortName ? `(${d.departmentShortName})` : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* ========== Section 3: Condition & Remarks ========== */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>Condition & Remarks</h2>
          <div style={styles.grid}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Asset Condition</label>
              <select
                name="assetConditionId"
                value={String(formData.assetConditionId || '')}
                onChange={handleChange}
                style={styles.select}
              >
                <option value="">Select Condition</option>
                {conditions.map(c => (
                  <option key={c.id} value={String(c.id)}>
                    {c.assetconditionName}
                  </option>
                ))}
              </select>
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Remarks</label>
              <textarea
                name="remarks"
                value={formData.remarks}
                onChange={handleChange}
                rows="3"
                style={styles.textarea}
                placeholder="Enter any remarks..."
              />
            </div>
          </div>
        </section>

        {/* ========== Actions ========== */}
        <div style={styles.buttonGroup}>
          <button
            type="button"
            onClick={() => navigate('/assetdetails')}
            style={styles.cancelBtn}
          >
            Cancel
          </button>
          <button type="submit" disabled={loading} style={styles.submitBtn}>
            {loading
              ? 'Saving...'
              : isEditing
                ? 'Update Transfer'
                : isBulkMode
                  ? `Save`
                  : 'Create Transfer'}
          </button>
        </div>
      </form>
    </div>
  );
}

const styles = {
  page: { padding: 8, margin: '0 auto' },
  title: { fontSize: 28, color: '#0f172a', marginBottom: 16 },
  banner: {
    backgroundColor: '#eff6ff',
    color: '#1e40af',
    padding: '10px 14px',
    borderRadius: 8,
    marginBottom: 16
  },
  form: { backgroundColor: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 4px 6px rgba(0,0,0,0.05)' },
  section: { marginBottom: 32, paddingBottom: 20, borderBottom: '1px solid #e2e8f0' },
  sectionTitle: { fontSize: 18, color: '#1e293b', marginBottom: 16 },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 },
  assetList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
    gap: 8,
    marginBottom: 16
  },
  assetCard: {
    padding: '10px 14px',
    border: '1px solid #e2e8f0',
    borderRadius: 8,
    backgroundColor: '#f8fafc'
  },
  assetMeta: { fontSize: 12, color: '#64748b', marginTop: 2 },
  formGroup: { display: 'flex', flexDirection: 'column', gap: 4 },
  label: { fontSize: 13, fontWeight: 600, color: '#334155' },
  input: { padding: '10px 12px', borderRadius: 8, border: '1px solid #d1d5db', fontSize: 14, outline: 'none' },
  select: { padding: '10px 12px', borderRadius: 8, border: '1px solid #d1d5db', fontSize: 14, backgroundColor: '#fff' },
  textarea: { padding: '10px 12px', borderRadius: 8, border: '1px solid #d1d5db', fontSize: 14, fontFamily: 'inherit' },
  buttonGroup: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 24,
    paddingTop: 16,
    borderTop: '1px solid #e2e8f0'
  },
  cancelBtn: { padding: '10px 24px', borderRadius: 8, border: '1px solid #d1d5db', backgroundColor: '#fff', cursor: 'pointer' },
  submitBtn: { padding: '10px 24px', borderRadius: 8, border: 'none', backgroundColor: '#2563eb', color: '#fff', fontWeight: 600, cursor: 'pointer' }
};