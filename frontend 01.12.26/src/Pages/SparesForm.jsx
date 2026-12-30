import { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAssetTransfers } from '../context/AssetTransferContext';
import axios from 'axios';
import API_URLS from '../config/api';
import SearchableDropdown from '../Components/SearchableDropdown';
import { showAlert,showBatchResult } from '../utils/swalService';

export default function SparesForm() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addTransfer, updateTransfer, getTransferById } = useAssetTransfers();
  const isEditing = !!id;

  const FORCED_TYPE = 'Spares';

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
  const [spareMasters, setSpareMasters] = useState([]);
  const [selectedAssets, setSelectedAssets] = useState([]);

  const [formData, setFormData] = useState({
    assetId: '',
    assetName: '',
    transferDate: new Date().toISOString().split('T')[0],
    transferType: FORCED_TYPE,

    assetIssue: '',
    assetIssueDate: '',
    actionTaken: '',
    actionTakenDate: '',
    vendorName: '',
    vendorBillNo: '',

    sourceEmployeeCode: '',
    sourceLocationId: '',
    sourceDepartmentId: '',

    assetConditionId: '',
    remarks: ''
  });

  // ✅ GRID STATE — array of spare rows
  const [spares, setSpares] = useState([
    { spareId: '', quantity: '', cost: '' }
  ]);

  // Load master data
  useEffect(() => {
    const load = async () => {
      try {
        const [a, e, l, d, c, s] = await Promise.all([
          axios.get(`${API_URLS.assets}/all`),
          axios.get(API_URLS.employeesDropdown),
          axios.get(API_URLS.locations),
          axios.get(API_URLS.departments),
          axios.get(API_URLS.assetconditions),
          axios.get(API_URLS.spareDetails)
        ]);
        setAssets(a.data.data || []);
        setEmployees(e.data.data || []);
        setLocations(l.data.data || []);
        setDepartments(d.data.data || []);
        setConditions(c.data.data || []);
        setSpareMasters(s.data.data || []);
      } catch (err) {
        console.error('❌ Failed to load master data:', err);
        //  alert('Failed to load master data');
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

            assetIssue: t.assetIssue || '',
            assetIssueDate: t.assetIssueDate ? t.assetIssueDate.split('T')[0] : '',
            actionTaken: t.actionTaken || '',
            actionTakenDate: t.actionTakenDate ? t.actionTakenDate.split('T')[0] : '',
            vendorName: t.vendorName || '',
            vendorBillNo: t.vendorBillNo || '',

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

          // ✅ Load spares grid from sparesJson
          if (t.sparesJson) {
            try {
              const parsed = JSON.parse(t.sparesJson);
              if (Array.isArray(parsed) && parsed.length > 0) {
                setSpares(
                  parsed.map((s) => ({
                    spareId: s.spareId ? String(s.spareId) : '',
                    quantity: s.quantity ? String(s.quantity) : '',
                    cost: s.cost ? String(s.cost) : ''
                  }))
                );
              }
            } catch (e) {
              console.warn('⚠️ Failed to parse sparesJson:', e);
            }
          }

          if (t.asset) setSelectedAssets([t.asset]);
        }
      })();
    }
  }, [id, isEditing, getTransferById]);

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

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // ============================================
  // ✅ GRID HANDLERS
  // ============================================
  const handleSpareRowChange = (index, field, value) => {
    setSpares((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row))
    );
  };

  const addSpareRow = () => {
    setSpares((prev) => [...prev, { spareId: '', quantity: '', cost: '' }]);
  };

  const removeSpareRow = (index) => {
    setSpares((prev) => {
      if (prev.length === 1) {
        return [{ spareId: '', quantity: '', cost: '' }];
      }
      return prev.filter((_, i) => i !== index);
    });
  };

  const computeTotalCost = () => {
    return spares.reduce((sum, row) => {
      const q = parseFloat(row.quantity) || 0;
      const c = parseFloat(row.cost) || 0;
      return sum + q * c;
    }, 0);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.transferDate) {
      showAlert.warning('Spare date is required');
      return;
    }

    // ✅ Filter rows that have any data
    const filledRows = spares.filter(
      (row) => row.spareId || row.quantity || row.cost
    );

    // ✅ Item A: Check for duplicate spares
    const spareIds = filledRows.map((r) => r.spareId).filter(Boolean);
    const uniqueIds = new Set(spareIds);
    if (spareIds.length !== uniqueIds.size) {
      showAlert.warning('⚠️ Duplicate spare selected. Each spare can only appear once.');
      return;
    }

    // ✅ Item B: Validate quantity and cost per row
    for (let i = 0; i < filledRows.length; i++) {
      const row = filledRows[i];
      const qty = parseFloat(row.quantity);
      const cost = parseFloat(row.cost);

      if (!row.spareId) {
        showAlert.warning(`⚠️ Row ${i + 1}: Please select a spare.`);
        return;
      }
      if (!qty || qty <= 0) {
        showAlert.warning(`⚠️ Row ${i + 1}: Quantity must be greater than 0.`);
        return;
      }
      if (!cost || cost <= 0) {
        showAlert.warning(`⚠️ Row ${i + 1}: Cost must be greater than 0.`);
        return;
      }
    }

    // ✅ Build valid spares list
    const validSpares = filledRows.map((row) => ({
      spareId: parseInt(row.spareId, 10),
      quantity: parseFloat(row.quantity),
      cost: parseFloat(row.cost)
    }));

    // ✅ Item D: Calculate total cost
    const totalSparesCost = validSpares.reduce(
      (sum, r) => sum + r.quantity * r.cost,
      0
    );

    const basePayload = {
      assetName: formData.assetName || null,
      transferDate: formData.transferDate,
      transferType: FORCED_TYPE,

      assetIssue: formData.assetIssue || null,
      assetIssueDate: formData.assetIssueDate || null,
      actionTaken: formData.actionTaken || null,
      actionTakenDate: formData.actionTakenDate || null,
      vendorName: formData.vendorName || null,
      vendorBillNo: formData.vendorBillNo || null,

      sourceEmployeeCode: formData.sourceEmployeeCode || null,
      sourceLocationId: formData.sourceLocationId || null,
      sourceDepartmentId: formData.sourceDepartmentId || null,

      assetConditionId: formData.assetConditionId || null,
      remarks: formData.remarks || null,
      status: 'Completed',

      // ✅ Serialize + save total
      sparesJson: JSON.stringify(validSpares),
      sparesCost: totalSparesCost
    };

    setLoading(true);

    if (isBulkMode && selectedAssets.length > 0 && !isEditing) {
      let successCount = 0;
      let failCount = 0;
      const failedAssets = [];   // ✅ Item I: track which failed

      for (const asset of selectedAssets) {
        const payload = { ...basePayload, assetId: asset.id };
        const res = await addTransfer(payload);
        if (res.success) {
          successCount++;
        } else {
          failCount++;
          failedAssets.push(asset.assetID || `ID ${asset.id}`);
        }
      }

      setLoading(false);



      // let msg = `${successCount} spares record(s) created.`;

      // if (failCount > 0) {
      //   msg += `\n\n${failCount} failed:\n${failedAssets.join('\n')}`;
      // }

      // if (failCount > 0 && successCount > 0) {
      //   showAlert.warning(msg, 'Partial Spares Update');
      // } else if (failCount > 0) {
      //   showAlert.error(msg, 'Spares Update Failed');
      // } else {
      //   showAlert.success(msg);
      // }
      showBatchResult('spares record', successCount, failCount, failedAssets.join('\n'));
      navigate('/spares');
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
      showAlert.success(isEditing ? '✅ Spares updated' : '✅ Spares record created');
      navigate('/spares');
    } else {
      showAlert.error(res.error || 'Failed to save spares');
    }
  };

  if (masterLoading) {
    return <div style={{ padding: 40, textAlign: 'center' }}>Loading...</div>;
  }

  const totalCost = computeTotalCost();

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>
        {isEditing
          ? '✏️ Edit Spares'
          : isBulkMode
            ? `➕ Spares for ${selectedAssets.length} Asset(s)`
            : '➕ Add Spares'}
      </h1>

      {isBulkMode && selectedAssets.length > 0 && (
        <div style={styles.banner}>
          ℹ️ {selectedAssets.length} asset(s) selected for spares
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

          <div style={styles.grid}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Spare Date *</label>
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

        {/* Section 2: Current Custodian */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>Current Custodian</h2>
          <p style={styles.hintText}>
            Auto-filled from the selected asset. You can override if needed.
          </p>
          <div style={styles.grid}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Employee</label>
              <select
                name="sourceEmployeeCode"
                value={formData.sourceEmployeeCode}
                onChange={handleChange}
                style={styles.select}
              >
                <option value="">Unassigned</option>
                {employees.map((emp) => (
                  <option key={emp.employeeCode} value={emp.employeeCode}>
                    {emp.employeeName} ({emp.employeeCode})
                  </option>
                ))}
              </select>
            </div>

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

        {/* Section 3: Issue Details */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>Issue Details</h2>
          <div style={styles.grid}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Asset Issue</label>
              <input
                type="text"
                name="assetIssue"
                value={formData.assetIssue}
                onChange={handleChange}
                style={styles.input}
                placeholder="Describe the issue..."
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Asset Issue Date</label>
              <input
                type="date"
                name="assetIssueDate"
                value={formData.assetIssueDate}
                onChange={handleChange}
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Action Taken</label>
              <input
                type="text"
                name="actionTaken"
                value={formData.actionTaken}
                onChange={handleChange}
                style={styles.input}
                placeholder="Describe the action..."
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Action Taken Date</label>
              <input
                type="date"
                name="actionTakenDate"
                value={formData.actionTakenDate}
                onChange={handleChange}
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Vendor Name</label>
              <input
                type="text"
                name="vendorName"
                value={formData.vendorName}
                onChange={handleChange}
                style={styles.input}
                placeholder="Vendor / service provider"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Vendor Bill No</label>
              <input
                type="text"
                name="vendorBillNo"
                value={formData.vendorBillNo}
                onChange={handleChange}
                style={styles.input}
                placeholder="Bill / invoice number"
              />
            </div>
          </div>
        </section>

        {/* Section 4: Spare Items (GRID) */}
        <section style={styles.section}>
          <h2 style={styles.sectionTitle}>Spare Items</h2>

          <div style={styles.gridTable}>
            <table style={styles.sparesTable}>
              <thead>
                <tr>
                  <th style={styles.gridTh}>#</th>
                  <th style={styles.gridTh}>Spare Details</th>
                  <th style={styles.gridTh}>Quantity</th>
                  <th style={styles.gridTh}>Cost</th>
                  <th style={styles.gridTh}>Action</th>
                </tr>
              </thead>
              <tbody>
                {spares.map((row, index) => (
                  <tr key={index}>
                    <td style={styles.gridTd}>{index + 1}</td>
                    <td style={styles.gridTd}>
                      <select
                        value={row.spareId}
                        onChange={(e) =>
                          handleSpareRowChange(index, 'spareId', e.target.value)
                        }
                        style={styles.gridInput}
                      >
                        <option value="">-- Select Spare --</option>
                        {spareMasters.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.spareName} ({s.spareCode})
                          </option>
                        ))}
                      </select>
                    </td>
                    <td style={styles.gridTd}>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={row.quantity}
                        onChange={(e) =>
                          handleSpareRowChange(index, 'quantity', e.target.value)
                        }
                        style={styles.gridInput}
                        placeholder="0"
                      />
                    </td>
                    <td style={styles.gridTd}>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={row.cost}
                        onChange={(e) =>
                          handleSpareRowChange(index, 'cost', e.target.value)
                        }
                        style={styles.gridInput}
                        placeholder="0.00"
                      />
                    </td>
                    <td style={styles.gridTd}>
                      <button
                        type="button"
                        onClick={() => removeSpareRow(index)}
                        style={styles.removeRowBtn}
                        title="Remove row"
                      >
                        ✕
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={styles.gridActions}>
            <button
              type="button"
              onClick={addSpareRow}
              style={styles.addRowBtn}
            >
              + Add Row
            </button>

            <div style={styles.totalCostDisplay}>
              <strong>Total Cost: </strong>
              <span style={styles.totalCostValue}>
                ₹{totalCost.toFixed(2)}
              </span>
            </div>
          </div>
        </section>

        {/* Section 5: Condition & Remarks */}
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
                placeholder="Additional remarks..."
              />
            </div>
          </div>
        </section>

        {/* Actions */}
        <div style={styles.buttonGroup}>
          <button
            type="button"
            onClick={() => navigate('/spares')}
            style={styles.cancelBtn}
          >
            Cancel
          </button>
          <button type="submit" disabled={loading} style={styles.submitBtn}>
            {loading
              ? 'Saving...'
              : isEditing
                ? 'Update Spares'
                : isBulkMode
                  ? `Save Spares for ${selectedAssets.length} Asset(s)`
                  : 'Create Spares Record'}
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
    backgroundColor: '#e0e7ff',
    color: '#3730a3',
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

  // ✅ Grid styles
  gridTable: {
    overflowX: 'auto',
    marginBottom: 12
  },
  sparesTable: {
    width: '100%',
    borderCollapse: 'collapse',
    minWidth: '600px'
  },
  gridTh: {
    textAlign: 'left',
    padding: '10px 12px',
    backgroundColor: '#f1f5f9',
    borderBottom: '1px solid #e2e8f0',
    fontSize: 13,
    fontWeight: 600,
    color: '#334155'
  },
  gridTd: {
    padding: '8px 12px',
    borderBottom: '1px solid #e2e8f0',
    fontSize: 13
  },
  gridInput: {
    width: '100%',
    padding: '8px 10px',
    borderRadius: 6,
    border: '1px solid #d1d5db',
    fontSize: 13,
    outline: 'none',
    boxSizing: 'border-box'
  },
  removeRowBtn: {
    padding: '6px 10px',
    borderRadius: 6,
    border: '1px solid #fecdd3',
    backgroundColor: '#fff1f2',
    color: '#be123c',
    cursor: 'pointer',
    fontWeight: 700,
    fontSize: 12
  },
  gridActions: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 12
  },
  addRowBtn: {
    padding: '8px 16px',
    borderRadius: 8,
    border: '1px dashed #2563eb',
    backgroundColor: '#eff6ff',
    color: '#1e40af',
    cursor: 'pointer',
    fontWeight: 600,
    fontSize: 13
  },
  totalCostDisplay: {
    fontSize: 14,
    color: '#334155'
  },
  totalCostValue: {
    color: '#059669',
    fontWeight: 700,
    fontSize: 16,
    marginLeft: 4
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
    backgroundColor: '#4f46e5',
    color: '#fff',
    fontWeight: 600,
    cursor: 'pointer'
  }
};