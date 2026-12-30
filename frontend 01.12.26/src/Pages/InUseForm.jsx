import { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAssetTransfers } from '../context/AssetTransferContext';
import axios from 'axios';
import API_URLS from '../config/api';
import SearchableDropdown from '../Components/SearchableDropdown';
import { showAlert } from '../utils/swalService';

export default function InUseForm() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addTransfer, updateTransfer, getTransferById } = useAssetTransfers();
  const isEditing = !!id;

  const FORCED_TYPE = 'In-use';

  const selectedIdsParam = searchParams.get('selected');
  const selectedIds = selectedIdsParam
    ? selectedIdsParam.split(',').map((s) => s.trim()).filter(Boolean)
    : [];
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
    transferType: FORCED_TYPE,

    // ✅ In-use specific
    inUseFromDate: new Date().toISOString().split('T')[0],

    // ✅ Current custodian (from asset) — editable
    sourceEmployeeCode: '',
    sourceLocationId: '',
    sourceDepartmentId: '',

    assetConditionId: '',
    remarks: ''
  });

  // Load master data
  useEffect(() => {
    const load = async () => {
      try {
        const [a, e, l, d, c] = await Promise.all([
          axios.get(`${API_URLS.assets}/all`),
          axios.get(API_URLS.employeesDropdown),
          axios.get(API_URLS.locations),
          axios.get(API_URLS.departments),
          axios.get(API_URLS.assetconditions),
        ]);
        setAssets(a.data.data || []);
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
  }, []);

  // Prefill from URL-selected assets
  useEffect(() => {
    if (!isBulkMode || assets.length === 0) return;

    const chosen = assets.filter((a) => selectedIds.includes(String(a.id)));
    if (chosen.length === 0) return;

    setSelectedAssets(chosen);
    const first = chosen[0];

    setFormData((prev) => ({
      ...prev,
      assetId: String(first.id),
      assetName: `${first.brand || ''} ${first.model || ''}`.trim() || first.assetID,

      sourceEmployeeCode: first.employeecode || '',
      sourceLocationId: first.locationId ? String(first.locationId) : '',
      sourceDepartmentId: first.departmentId ? String(first.departmentId) : '',

      assetConditionId: first.assetconditionId ? String(first.assetconditionId) : ''
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assets, isBulkMode, selectedIds.join(',')]);

  // Load existing if editing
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
            transferType: FORCED_TYPE,

            inUseFromDate: t.inUseFromDate
              ? t.inUseFromDate.split('T')[0]
              : t.transferDate || new Date().toISOString().split('T')[0],

            sourceEmployeeCode: t.sourceEmployeeCode || t.asset?.employeecode || '',
            sourceLocationId: t.sourceLocationId
              ? String(t.sourceLocationId)
              : t.asset?.locationId
                ? String(t.asset.locationId)
                : '',
            sourceDepartmentId: t.sourceDepartmentId
              ? String(t.sourceDepartmentId)
              : t.asset?.departmentId
                ? String(t.asset.departmentId)
                : '',

            assetConditionId: t.assetConditionId ? String(t.assetConditionId) : '',
            remarks: t.remarks || ''
          });
          if (t.asset) setSelectedAssets([t.asset]);
        }
      })();
    }
  }, [id, isEditing, getTransferById]);

  // When asset selected manually
  const handleAssetChange = (e, selectedOption = null) => {
    const assetId = selectedOption?.value || e.target.value;
    const asset = assets.find((a) => String(a.id) === String(assetId));

    if (!asset) {
      setFormData((prev) => ({
        ...prev,
        assetId,
        assetName: '',
        sourceEmployeeCode: '',
        sourceLocationId: '',
        sourceDepartmentId: '',
        assetConditionId: ''
      }));
      setSelectedAssets([]);
      return;
    }

    setSelectedAssets([asset]);
    setFormData((prev) => ({
      ...prev,
      assetId,
      assetName: `${asset.brand || ''} ${asset.model || ''}`.trim() || asset.assetID,
      sourceEmployeeCode: asset.employeecode || '',
      sourceLocationId: asset.locationId ? String(asset.locationId) : '',
      sourceDepartmentId: asset.departmentId ? String(asset.departmentId) : '',
      assetConditionId: asset.assetconditionId ? String(asset.assetconditionId) : ''
    }));
  };

  // When employee selected — fetch their location/department
  const handleEmployeeChange = async (e, selectedOption = null) => {
    const code = selectedOption?.value || e.target.value;

    setFormData((prev) => ({ ...prev, sourceEmployeeCode: code }));

    if (!code) return;

    try {
      const res = await axios.get(`${API_URLS.employees}/code/${code}`);
      if (res.data.success) {
        const emp = res.data.data;
        setFormData((prev) => ({
          ...prev,
          sourceEmployeeCode: code,
          sourceLocationId: emp.locationId ? String(emp.locationId) : prev.sourceLocationId,
          sourceDepartmentId: emp.departmentId ? String(emp.departmentId) : prev.sourceDepartmentId
        }));
      }
    } catch (err) {
      console.error('❌ Failed to fetch employee details:', err);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.inUseFromDate) {

      showAlert.warning('In-use From Date is required');

      return;
    }

    const basePayload = {
      assetName: formData.assetName || null,
      transferDate: formData.transferDate,
      transferType: FORCED_TYPE,

      inUseFromDate: formData.inUseFromDate || null,

      sourceEmployeeCode: formData.sourceEmployeeCode || null,
      sourceLocationId: formData.sourceLocationId || null,
      sourceDepartmentId: formData.sourceDepartmentId || null,

      assetConditionId: formData.assetConditionId || null,
      remarks: formData.remarks || null,
      status: 'Completed'
    };

    setLoading(true);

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

      const msg = `${successCount} in-use record(s) created${failCount ? `, ${failCount} failed` : ''}.`;

      if (failCount > 0 && successCount > 0) {
        showAlert.warning(msg, 'Partial In-Use Update');
      } else if (failCount > 0) {
        showAlert.error(msg, 'In-Use Update Failed');
      } else {
        showAlert.success(msg);
      }
      navigate('/in-use');
      return;
    }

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
    
      showAlert.success(isEditing ? '✅ In-use record updated' : '✅ In-use record created');

      navigate('/in-use');
    } else {
      showAlert.error(res.error || 'Failed to save in-use record');
    }
  };

  if (masterLoading) {
    return <div style={{ padding: 40, textAlign: 'center' }}>Loading...</div>;
  }

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>
        {isEditing
          ? '✏️ Edit In-use'
          : isBulkMode
            ? `➕ Mark ${selectedAssets.length} Asset(s) as In-use`
            : '➕ Add In-use'}
      </h1>

      {isBulkMode && selectedAssets.length > 0 && (
        <div style={styles.banner}>
          ℹ️ {selectedAssets.length} asset(s) marked as In-use
        </div>
      )}

      <form onSubmit={handleSubmit} style={styles.form}>
        {/* Section 1: Asset */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>
            {isBulkMode ? `Selected Asset(s) (${selectedAssets.length})` : 'Asset'}
          </h2>

          {!isBulkMode && !isEditing && (
            <div style={styles.grid}>
              <SearchableDropdown
                label="Asset *"
                placeholder="Search asset..."
                value={formData.assetId}
                onChange={handleAssetChange}
                options={assets.map((a) => ({
                  value: a.id,
                  label: `${a.assetID} — ${a.brand || ''} ${a.model || ''}`.trim(),
                  subLabel: a.serialNumber || ''
                }))}
                searchKeys={['label', 'subLabel']}
                style={{ name: 'assetId' }}
              />
            </div>
          )}

          {(isBulkMode || isEditing) && (
            <div style={styles.assetList}>
              {selectedAssets.map((a) => (
                <div key={a.id} style={styles.assetCard}>
                  <div>
                    <strong>{a.assetID}</strong>
                  </div>
                  <div style={styles.assetMeta}>
                    {a.brand || ''} {a.model || ''} · SN: {a.serialNumber || '—'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Section 2: In-use Details */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>In-use Details</h2>
          <div style={styles.grid}>
            <div style={styles.formGroup}>
              <label style={styles.label}>In-use From Date *</label>
              <input
                type="date"
                name="inUseFromDate"
                value={formData.inUseFromDate}
                onChange={handleChange}
                style={styles.input}
                required
              />
            </div>
          </div>
        </section>

        {/* Section 3: Current Custodian (prefilled from asset, editable) */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>Current Custodian</h2>
          <p style={styles.hintText}>
            Auto-filled from the selected asset. You can override if needed.
          </p>
          <div style={styles.grid}>
            <SearchableDropdown
              label="Employee"
              placeholder="Search employee..."
              value={formData.sourceEmployeeCode}
              onChange={handleEmployeeChange}
              options={employees.map((emp) => ({
                value: emp.employeeCode,
                label: `${emp.employeeName} (${emp.employeeCode})`,
                subLabel: emp.email
              }))}
              searchKeys={['label', 'value']}
              style={{ name: 'sourceEmployeeCode' }}
            />

            <div style={styles.formGroup}>
              <label style={styles.label}>Location</label>
              <select
                name="sourceLocationId"
                value={String(formData.sourceLocationId || '')}
                onChange={handleChange}
                style={styles.select}
              >
                <option value="">Select Location</option>
                {locations.map((l) => (
                  <option key={l.id} value={String(l.id)}>
                    {l.locationName}
                  </option>
                ))}
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Department</label>
              <select
                name="sourceDepartmentId"
                value={String(formData.sourceDepartmentId || '')}
                onChange={handleChange}
                style={styles.select}
              >
                <option value="">Select Department</option>
                {departments.map((d) => (
                  <option key={d.id} value={String(d.id)}>
                    {d.deptName}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </section>

        {/* Section 4: Condition & Remarks */}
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
                {conditions.map((c) => (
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
                placeholder="Any additional remarks..."
              />
            </div>
          </div>
        </section>

        {/* Actions */}
        <div style={styles.buttonGroup}>
          <button
            type="button"
            onClick={() => navigate('/in-use')}
            style={styles.cancelBtn}
          >
            Cancel
          </button>
          <button type="submit" disabled={loading} style={styles.submitBtn}>
            {loading
              ? 'Saving...'
              : isEditing
                ? 'Update In-use'
                : isBulkMode
                  ? `Mark ${selectedAssets.length} Asset(s) as In-use`
                  : 'Create In-use Record'}
          </button>
        </div>
      </form>
    </div>
  );
}

const styles = {
  page: { padding: 24, maxWidth: 1400, margin: '0 auto' },
  title: { fontSize: 28, color: '#0f172a', marginBottom: 16 },
  banner: {
    backgroundColor: '#dcfce7',
    color: '#166534',
    padding: '10px 14px',
    borderRadius: 8,
    marginBottom: 16
  },
  hintText: {
    fontSize: 12,
    color: '#64748b',
    marginTop: -8,
    marginBottom: 12,
    fontStyle: 'italic'
  },
  form: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    boxShadow: '0 4px 6px rgba(0,0,0,0.05)'
  },
  section: {
    marginBottom: 32,
    paddingBottom: 20,
    borderBottom: '1px solid #e2e8f0'
  },
  sectionTitle: { fontSize: 18, color: '#1e293b', marginBottom: 16 },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: 16
  },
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
  input: {
    padding: '10px 12px',
    borderRadius: 8,
    border: '1px solid #d1d5db',
    fontSize: 14,
    outline: 'none'
  },
  select: {
    padding: '10px 12px',
    borderRadius: 8,
    border: '1px solid #d1d5db',
    fontSize: 14,
    backgroundColor: '#fff'
  },
  textarea: {
    padding: '10px 12px',
    borderRadius: 8,
    border: '1px solid #d1d5db',
    fontSize: 14,
    fontFamily: 'inherit'
  },
  buttonGroup: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 24,
    paddingTop: 16,
    borderTop: '1px solid #e2e8f0'
  },
  cancelBtn: {
    padding: '10px 24px',
    borderRadius: 8,
    border: '1px solid #d1d5db',
    backgroundColor: '#fff',
    cursor: 'pointer'
  },
  submitBtn: {
    padding: '10px 24px',
    borderRadius: 8,
    border: 'none',
    backgroundColor: '#059669',
    color: '#fff',
    fontWeight: 600,
    cursor: 'pointer'
  }
};