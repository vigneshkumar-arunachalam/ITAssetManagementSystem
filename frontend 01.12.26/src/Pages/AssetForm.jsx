import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAssets } from '../context/AssetContext';
import axios from 'axios';
import API_URLS from '../config/api';
import SearchableDropdown from '../Components/SearchableDropdown';
import { showAlert } from '../utils/swalService';

// ✅ Company code constant
const COMPANY_CODE = 'CACPL';

// ✅ Helper to derive a short name from a full name if none exists
const deriveShortName = (name, fallback = 'NA') => {
  if (!name) return fallback;
  const caps = name.match(/[A-Z]/g);
  if (caps && caps.length >= 2) {
    return caps.join('').substring(0, 4);
  }
  return name.replace(/[^a-zA-Z]/g, '').substring(0, 3).toUpperCase() || fallback;
};

export default function AssetForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addAsset, updateAsset, getAssetById } = useAssets();

  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    assetID: '',
    assetTypeID: '',
    serialNumber: '',
    brand: '',
    model: '',
    assetPurchaseDate: new Date().toISOString().split('T')[0],
    assetInstallationDate: new Date().toISOString().split('T')[0],
    assetInstalledBy: '',
    assetstatusId: '',
    assetconditionId: '',
    warrantystartdate: new Date().toISOString().split('T')[0],
    warrantyenddate: '',
    assetDescription: '',
    assetage: '',
    remarks: '',
    warrantystatusid: '',
    employeecode: '',
    locationId: '',
    departmentId: '',
    unitprice: '',
    GSTvalue: '',
    PONumber: '',
    PODate: new Date().toISOString().split('T')[0],
    totalcost: '',
    vendorCode: '',
    vendorName: '',
    processor: '',
    RAM: '',
    HDD: '',
    Monitor: '',
    storage: '',
    OS: '',
    isActive: true,
    usageType: '',
    usageTypeDescription: ''
  });

  const [locations, setLocations] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [assetStatuses, setAssetStatuses] = useState([]);
  const [assetConditions, setAssetConditions] = useState([]);
  const [warrantyStatuses, setWarrantyStatuses] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [assetTypes, setAssetTypes] = useState([]);
  const [masterLoading, setMasterLoading] = useState(false);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [fetchingEmployee, setFetchingEmployee] = useState(false);
  const [generatingAssetID, setGeneratingAssetID] = useState(false);
  const isEditing = !!id;

  // Fetch master data
  useEffect(() => {
    const fetchMasterData = async () => {
      try {
        setMasterLoading(true);
        const [locationsRes, departmentsRes, statusesRes, conditionsRes, warrantiesRes, employeesRes, vendorsRes, assetTypesRes] = await Promise.all([
          axios.get(API_URLS.locations),
          axios.get(API_URLS.departments),
          axios.get(API_URLS.assetstatuses),
          axios.get(API_URLS.assetconditions),
          axios.get(API_URLS.warrantystatuses),
          axios.get(API_URLS.employeesDropdown),
          axios.get(API_URLS.vendors),
          axios.get(API_URLS.assettypes),
        ]);

        setLocations(locationsRes.data.data || []);
        setDepartments(departmentsRes.data.data || []);
        setAssetStatuses(statusesRes.data.data || []);
        setAssetConditions(conditionsRes.data.data || []);
        setWarrantyStatuses(warrantiesRes.data.data || []);
        setEmployees(employeesRes.data.data || []);
        setVendors(vendorsRes.data.data || []);
        setAssetTypes(assetTypesRes.data.data || []);

        // console.log('✅ Master data loaded successfully');
        // console.log('Vendors:', vendorsRes.data.data || []);
      } catch (error) {
        console.error('❌ Error fetching master data:', error);
        //  alert('Failed to load dropdown data. Please check console for details.');
      } finally {
        setMasterLoading(false);
      }
    };

    fetchMasterData();
  }, []);

  // Fetch employee details (fallback if selectedOption not available)
  const fetchEmployeeDetails = async (employeeCode) => {
    if (!employeeCode) {
      setFormData(prev => ({
        ...prev,
        locationId: '',
        departmentId: ''
      }));
      return;
    }

    try {
      setFetchingEmployee(true);
      const response = await axios.get(`${API_URLS.employees}/code/${employeeCode}`);

      if (response.data.success) {
        const employee = response.data.data;
        setFormData(prev => ({
          ...prev,
          locationId: employee.locationId || '',
          departmentId: employee.departmentId || ''
        }));
      }
    } catch (error) {
      console.error('❌ Error fetching employee details:', error);
    } finally {
      setFetchingEmployee(false);
    }
  };

  // ✅ Auto-generate Asset ID with full debug logging
  const generateAssetID = async (assetTypeId, departmentId, locationId) => {
    console.log('🚀 generateAssetID called with:');
    console.log('   assetTypeId:', assetTypeId, '| type:', typeof assetTypeId);
    console.log('   departmentId:', departmentId, '| type:', typeof departmentId);
    console.log('   locationId:', locationId, '| type:', typeof locationId);

    if (!assetTypeId) {
      console.log('⚠️ Missing Asset Type - skipping generation');
      return;
    }

    if (isEditing) {
      console.log('ℹ️ Editing mode - skipping generation');
      return;
    }

    try {
      setGeneratingAssetID(true);

      const assetType = assetTypes.find(t => String(t.id) === String(assetTypeId));


      console.log('📋 Found master records:');
      console.log('   assetType:', assetType);


      if (!assetType) {
        console.warn('⚠️ Missing asset type master data - cannot generate');
        return;
      }

      // ✅ Robust short name fallback chain
      const typeShort = assetType.assetTypeShortName
        || assetType.assetTypeCode
        || deriveShortName(assetType.assetTypeName, 'TYP');

      console.log('📋 Short names used:');
      console.log('   Type:', typeShort);


      if (!typeShort) {
        console.warn('⚠️ Missing asset type short names - cannot generate');
        return;
      }

      const prefix = `${COMPANY_CODE}-${typeShort}-`;
      console.log('🔍 Calling API with prefix:', prefix);
      console.log('🔗 Full URL:', `${API_URLS.assetNextNumber}?prefix=${encodeURIComponent(prefix)}`);

      const response = await axios.get(`${API_URLS.assetNextNumber}?prefix=${encodeURIComponent(prefix)}`);

      console.log('📥 API Response:', response.data);

      if (response.data.success) {
        const generatedID = response.data.data.fullAssetID;
        console.log('✅ Generated Asset ID:', generatedID);

        setFormData(prev => ({
          ...prev,
          assetID: generatedID
        }));
      } else {
        console.error('❌ API returned failure:', response.data);
      }
    } catch (error) {
      console.error('❌ Error generating Asset ID:', error);
      console.error('   Status:', error.response?.status);
      console.error('   Data:', error.response?.data);
    } finally {
      setGeneratingAssetID(false);
    }
  };

  // Fetch asset data if editing
  useEffect(() => {
    if (isEditing && !isDataLoaded) {
      const fetchAsset = async () => {
        try {
          const result = await getAssetById(id);
          if (result.success) {
            const asset = result.data;
            setFormData({
              assetID: asset.assetID || '',
              assetTypeID: asset.assetTypeID || '',
              serialNumber: asset.serialNumber || '',
              brand: asset.brand || '',
              model: asset.model || '',
              assetPurchaseDate: asset.assetPurchaseDate ? asset.assetPurchaseDate.split('T')[0] : new Date().toISOString().split('T')[0],
              assetInstallationDate: asset.assetInstallationDate ? asset.assetInstallationDate.split('T')[0] : new Date().toISOString().split('T')[0],
              assetInstalledBy: asset.assetInstalledBy || '',
              assetstatusId: asset.assetstatusId || '',
              assetconditionId: asset.assetconditionId || '',
              warrantystartdate: asset.warrantystartdate ? asset.warrantystartdate.split('T')[0] : new Date().toISOString().split('T')[0],
              warrantyenddate: asset.warrantyenddate ? asset.warrantyenddate.split('T')[0] : '',
              assetDescription: asset.assetDescription || '',
              assetage: asset.assetage || '',
              remarks: asset.remarks || '',
              warrantystatusid: asset.warrantystatusid || '',
              employeecode: asset.employeecode || '',
              locationId: asset.locationId || '',
              departmentId: asset.departmentId || '',
              unitprice: asset.unitprice || '',
              GSTvalue: asset.GSTvalue || '',
              PONumber: asset.PONumber || '',
              PODate: asset.PODate ? asset.PODate.split('T')[0] : new Date().toISOString().split('T')[0],
              totalcost: asset.totalcost || '',

              vendorCode: asset.vendor?.vendorCode || '',
              vendorName: asset.vendor?.vendorName || '',
              processor: asset.processor || '',
              RAM: asset.RAM || '',
              HDD: asset.HDD || '',
              Monitor: asset.Monitor || '',
              storage: asset.storage || '',
              OS: asset.OS || '',
              isActive: asset.isActive !== undefined ? asset.isActive : true,
              usageType: asset.usageType || '',
              usageTypeDescription: asset.usageTypeDescription || ''
            });
            setIsDataLoaded(true);
          }
        } catch (error) {
          console.error('Error fetching asset:', error);
          showAlert.error('Failed to load asset data');
        }
      };
      fetchAsset();
    }
  }, [id, isEditing, isDataLoaded, getAssetById]);

  // ✅ AUTO-REGENERATE Asset ID when key fields change
  useEffect(() => {
    if (isEditing) return;
    if (isDataLoaded) return;
    if (masterLoading) return;

    if (formData.assetTypeID) {
      // Build what the expected prefix should be
      const assetType = assetTypes.find(t => String(t.id) === String(formData.assetTypeID));


      if (!assetType) return;

      const typeShort = assetType.assetTypeShortName || assetType.assetTypeCode || deriveShortName(assetType.assetTypeName, 'TYP');


      if (!typeShort) return;

      const expectedPrefix = `${COMPANY_CODE}-${typeShort}-`;

      // Regenerate if assetID is empty OR doesn't match the expected prefix
      if (!formData.assetID || !formData.assetID.startsWith(expectedPrefix)) {
        console.log('🔄 Auto-regenerating Asset ID via useEffect');
        generateAssetID(formData.assetTypeID);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.assetTypeID, assetTypes, departments, locations, isEditing, isDataLoaded, masterLoading]);

  const handleChange = (e, selectedOption = null) => {
    const { name, value, type, checked } = e.target;
    console.log(`handleChange called for field: ${name}, value: ${value}, type: ${type}, checked: ${checked}`);
    if (name === 'employeecode') {
      if (selectedOption && selectedOption.locationId !== undefined) {
        const newLocationId = selectedOption.locationId || '';
        const newDepartmentId = selectedOption.departmentId || '';

        setFormData(prev => ({
          ...prev,
          employeecode: value,
          locationId: newLocationId,
          departmentId: newDepartmentId
        }));

        // The useEffect will auto-regenerate the Asset ID
      } else {
        setFormData(prev => ({
          ...prev,
          [name]: value
        }));
        fetchEmployeeDetails(value);
      }
    } else if (name === 'vendorCode') {
      // ✅ FIX: Properly handle vendor selection
      if (selectedOption) {
        setFormData(prev => ({
          ...prev,
          vendorCode: selectedOption.vendorCode || value,
          vendorName: selectedOption.vendorName || ''
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          vendorCode: value
        }));
      }
    } else if (name === 'assetTypeID') {
      setFormData(prev => ({
        ...prev,
        assetTypeID: value
      }));
    } else if (name === 'departmentId') {
      setFormData(prev => ({
        ...prev,
        departmentId: value
      }));
    } else if (name === 'locationId') {
      setFormData(prev => ({
        ...prev,
        locationId: value
      }));
    } else if (name === 'unitprice') {
      const numericValue = parseFloat(value) || 0;
      const gstRate = 0.18;
      const calculatedGst = numericValue * gstRate;
      const calculatedTotal = numericValue + calculatedGst;

      setFormData(prev => ({
        ...prev,
        [name]: value,
        GSTvalue: calculatedGst.toFixed(2),
        totalcost: calculatedTotal.toFixed(2)
      }));
    } else if (name === 'assetPurchaseDate') {
      let ageInYears = "";

      if (value) {
        const purchaseDate = new Date(value);
        const currentDate = new Date();
        const timeDiff = currentDate - purchaseDate;
        const millisecondsInYear = 1000 * 60 * 60 * 24 * 365.25;
        const calculatedAge = timeDiff / millisecondsInYear;
        ageInYears = calculatedAge > 0 ? calculatedAge.toFixed(1) : "0.0";
      }

      setFormData(prev => ({
        ...prev,
        [name]: value,
        assetage: ageInYears
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // ✅ Frontend validation
    if (!formData.assetID || formData.assetID.trim() === '') {
      showAlert.warning('⚠️ Asset ID is empty. Please select Asset Type, Location, and Department.');
      return;
    }

    if (!formData.assetTypeID || !formData.locationId || !formData.departmentId) {
      showAlert.warning('⚠️ Please select Asset Type, Location, and Department.');
      return;
    }

    if (!formData.assetconditionId) {
      showAlert.warning('⚠️ Please select Asset Condition.');
      return;
    }

    if (!formData.warrantystatusid) {
      showAlert.warning('⚠️ Please select Warranty Status.');
      return;
    }
     if (!formData.assetInstalledBy) {
      showAlert.warning('⚠️ Please select Asset Installed By');
      return;
    }
     if (!formData.brand) {
      showAlert.warning('⚠️ Please select Brand');
      return;
    }
      if (!formData.model) {
      showAlert.warning('⚠️ Please select Model');
      return;
    } 

     if (!formData.assetPurchaseDate) {
      showAlert.warning('⚠️ Please select Asset Purchase Date');
      return;
    }
      if (!formData.assetInstallationDate) {
      showAlert.warning('⚠️ Please select Asset Installation Date');
      return;
    }
    if (!formData.assetDescription) {
      showAlert.warning('⚠️ Please provide Asset Description');
      return;
    }
    if (!formData.remarks) {
      showAlert.warning('⚠️ Please provide Remarks');
      return;
    }

    setLoading(true);

    try {
      const selectedVendor = vendors.find(v => v.vendorCode === formData.vendorCode);

      const submitData = {
        ...formData,
        assetstatusId: 18, // ✅ InUse (Updated from Stock)
        vendorId: selectedVendor ? selectedVendor.id : null,
      };

      if (isEditing) {
        delete submitData.assetID;
        delete submitData.assetstatusId; // Backend ignores on edit
        delete submitData.vendorCode;
        delete submitData.vendorName;
      }

      // Convert empty dates to null
      ['assetPurchaseDate', 'assetInstallationDate', 'warrantystartdate', 'warrantyenddate', 'PODate'].forEach(field => {
        if (submitData[field] === '' || submitData[field] === undefined) {
          submitData[field] = null;
        }
      });

      // Convert empty numbers to null
      ['assetTypeID', 'assetconditionId', 'warrantystatusid', 'locationId', 'departmentId',
        'unitprice', 'GSTvalue', 'totalcost', 'assetage', 'Monitor'].forEach(field => {
          if (submitData[field] === '' || submitData[field] === undefined) {
            submitData[field] = null;
          }
        });

      // Convert empty strings to null
      ['serialNumber', 'brand', 'model', 'PONumber', 'assetInstalledBy', 'assetDescription',
        'remarks', 'processor', 'RAM', 'HDD', 'storage', 'OS', 'employeecode',
        'usageTypeDescription'].forEach(field => {
          if (submitData[field] === '' || submitData[field] === undefined) {
            submitData[field] = null;
          }
        });

      console.log('📤 Submitting:', JSON.stringify(submitData, null, 2));

      let result;
      if (isEditing) {
        result = await updateAsset(id, submitData);
      } else {
        result = await addAsset(submitData);
      }

      if (result.success) {
        // alert(isEditing ? '✅ Asset updated successfully!' : '✅ Asset created successfully!');
        showAlert.success(isEditing ? 'Asset updated successfully!' : 'Asset created successfully!');


        navigate('/assetdetails');
      } else {
        // alert(result.error || '❌ Failed to save asset');
        showAlert.error(result.error || '❌ Failed to save asset')
      }
    } catch (error) {
      console.error('Error saving asset:', error);
      showAlert.error('❌ An error occurred while saving the asset');
    } finally {
      setLoading(false);
    }
  };

  if (masterLoading) {
    return (
      <div style={styles.loadingContainer}>
        <h2>Loading form data...</h2>
        <div style={styles.spinner}></div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <h1 style={styles.title}>{isEditing ? '✏️ Edit Asset' : '➕ Add New Asset'}</h1>

      {isEditing && (
        <div style={styles.editBanner}>
          ⚠️ Editing Asset: <strong>{formData.assetID}</strong> - Make changes and click "Update Asset"
        </div>
      )}

      <form onSubmit={handleSubmit} style={styles.form}>
        {/* SECTION 1: Basic Information */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Basic Information</h2>
          <div style={styles.grid}>
            {/* ✅ Auto-generated Asset ID with manual regenerate button */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Asset ID <span style={styles.mandat}>*</span></label>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  name="assetID"
                  value={formData.assetID}
                  readOnly
                  style={{
                    ...styles.input,
                    backgroundColor: '#f0f9ff',
                    cursor: 'not-allowed',
                    fontWeight: '600',
                    color: '#1e40af',
                    flex: 1
                  }}
                  placeholder={generatingAssetID ? 'Generating...' : 'Auto-generated from selections'}
                  required
                />
                {!isEditing && (
                  <button
                    type="button"
                    onClick={() => generateAssetID(formData.assetTypeID, formData.departmentId, formData.locationId)}
                    disabled={generatingAssetID || !formData.assetTypeID || !formData.departmentId || !formData.locationId}
                    style={{
                      ...styles.generateBtn,
                      opacity: (generatingAssetID || !formData.assetTypeID || !formData.departmentId || !formData.locationId) ? 0.5 : 1,
                      cursor: (generatingAssetID || !formData.assetTypeID || !formData.departmentId || !formData.locationId) ? 'not-allowed' : 'pointer'
                    }}
                    title="Regenerate Asset ID"
                  >
                    {generatingAssetID ? '⏳' : '🔄'}
                  </button>
                )}
              </div>
              {isEditing ? (
                <span style={styles.hintText}>Asset ID cannot be changed</span>
              ) : formData.assetID ? (
                <span style={styles.successText}>✅ Auto-generated: {formData.assetID}</span>
              ) : (
                <span style={styles.hintText}>
                  ⚠️ Select Asset Type, Location & Department to generate
                </span>
              )}
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Asset Type <span style={styles.mandat}>*</span></label>
              <select
                name="assetTypeID"
                value={formData.assetTypeID}
                onChange={handleChange}
                style={styles.select}
                required
              >
                <option value="">Select Asset Type</option>
                {assetTypes.map(type => (
                  <option key={type.id} value={type.id}>
                    {type.assetTypeName} ({type.assetTypeShortName || type.assetTypeCode})
                  </option>
                ))}
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Serial Number</label>
              <input
                type="text"
                name="serialNumber"
                value={formData.serialNumber}
                onChange={handleChange}
                style={styles.input}
                placeholder="Enter Serial Number"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Brand (Manufacturer)</label>
              <input
                type="text"
                name="brand"
                value={formData.brand}
                onChange={handleChange}
                style={styles.input}
                placeholder="e.g., Dell, HP, Apple"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Model</label>
              <input
                type="text"
                name="model"
                value={formData.model}
                onChange={handleChange}
                style={styles.input}
                placeholder="e.g., Latitude 5420, EliteBook 840"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Asset Purchasing Date</label>
              <input
                type="date"
                name="assetPurchaseDate"
                value={formData.assetPurchaseDate}
                onChange={handleChange}
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Asset Installation Date</label>
              <input
                type="date"
                name="assetInstallationDate"
                value={formData.assetInstallationDate}
                onChange={handleChange}
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Asset Installed By</label>
              <select
                name="assetInstalledBy"
                value={formData.assetInstalledBy}
                onChange={handleChange}
                style={styles.input}
              >
                <option value="">Select an installer...</option>
                <option value="David Gunasekar Jesuraj">David Gunasekar Jesuraj (03022259)</option>
                <option value="Srinivasan Baskaran">Srinivasan Baskaran (03021065)</option>
                <option value="Veeramani Rajendran">Veeramani Rajendran (03021708)</option>
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Asset Status</label>
              <input
                type="text"
                value={
                  assetStatuses.find(s => String(s.id) === String(formData.assetstatusId))?.assetstatusName
                  || 'InUse' // ✅ Changed from 'Stock'
                }
                readOnly
                style={styles.inputDisabled1}
              />
              <span style={styles.hintText1}>
                Status changes via Transfer / Write Off / Repair / Spares / Idle / In-use modules only
              </span>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Asset Condition <span style={styles.mandat}>*</span></label>
              <select
                name="assetconditionId"
                value={formData.assetconditionId}
                onChange={handleChange}
                style={styles.select}
                required
              >
                <option value="">Select Condition</option>
                {assetConditions.map(condition => (
                  <option key={condition.id} value={condition.id}>
                    {condition.assetconditionName}
                  </option>
                ))}
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Warranty Start Date</label>
              <input
                type="date"
                name="warrantystartdate"
                value={formData.warrantystartdate}
                onChange={handleChange}
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Warranty End Date</label>
              <input
                type="date"
                name="warrantyenddate"
                value={formData.warrantyenddate}
                onChange={handleChange}
                style={styles.input}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Warranty Status <span style={styles.mandat}>*</span></label>
              <select
                name="warrantystatusid"
                value={formData.warrantystatusid}
                onChange={handleChange}
                style={styles.select}
                required
              >
                <option value="">Select Warranty Status</option>
                {warrantyStatuses.map(status => (
                  <option key={status.id} value={status.id}>
                    {status.warrantystatusName}
                  </option>
                ))}
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Asset Age (Years)</label>
              <input
                type="number"
                step="0.1"
                name="assetage"
                value={formData.assetage}
                readOnly
                style={{ ...styles.input, backgroundColor: '#f5f5f5', cursor: 'not-allowed' }}
                placeholder="0.0"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Asset Description</label>
              <textarea
                name="assetDescription"
                value={formData.assetDescription}
                onChange={handleChange}
                style={styles.textarea}
                rows="3"
                placeholder="Enter asset description..."
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Remarks</label>
              <textarea
                name="remarks"
                value={formData.remarks}
                onChange={handleChange}
                style={styles.textarea}
                rows="3"
                placeholder="Any additional remarks..."
              />
            </div>
          </div>
        </div>

        {/* SECTION 2: Employee Information */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Employee Information</h2>
          <div style={styles.grid}>
            <SearchableDropdown
              label="Employee Code"
              placeholder="Search employee by name or code..."
              value={formData.employeecode}
              onChange={handleChange}
              options={employees.map(emp => ({
                value: emp.employeeCode,
                label: `${emp.employeeName} (${emp.employeeCode})`,
                subLabel: emp.email,
                employeeName: emp.employeeName,
                employeeCode: emp.employeeCode,
                locationId: emp.locationId,
                departmentId: emp.departmentId
              }))}
              displayKey="label"
              valueKey="value"
              searchKeys={['label', 'employeeCode', 'employeeName']}
              style={{ name: 'employeecode' }}
            />

            {fetchingEmployee && (
              <span style={styles.hintText}>Loading employee details...</span>
            )}

            <div style={styles.formGroup}>
              <label style={styles.label}>Location <span style={styles.mandat}>*</span></label>
              <select
                name="locationId"
                value={formData.locationId}
                onChange={handleChange}
                style={styles.select}
                required
              >
                <option value="">Select Location</option>
                {locations.map(loc => (
                  <option key={loc.id} value={loc.id}>
                    {loc.locationName} ({loc.locationShortName || loc.locationCode})
                  </option>
                ))}
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Department <span style={styles.mandat}>*</span></label>
              <select
                name="departmentId"
                value={formData.departmentId}
                onChange={handleChange}
                style={styles.select}
                required
              >
                <option value="">Select Department</option>
                {departments.map(dept => (
                  <option key={dept.id} value={dept.id}>
                    {dept.deptName} ({dept.departmentShortName || dept.deptCode})
                  </option>
                ))}
              </select>
            </div>

            {/* Usage Type Dropdown */}
            <div style={styles.formGroup}>
              <label style={styles.label}>Usage Type <span style={styles.mandat}>*</span></label>
              <select
                name="usageType"
                value={formData.usageType}
                onChange={handleChange}
                style={styles.select}
                required
              >
                <option value="">Select Usage Type</option>
                <option value="individual">Individual</option>
                <option value="common">Common</option>
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Usage Type Description</label>
              <textarea
                name="usageTypeDescription"
                value={formData.usageTypeDescription}
                onChange={handleChange}
                style={styles.textarea}
                rows="3"
                placeholder="Any additional description..."
              />
            </div>


          </div>
        </div>

        {/* SECTION 3: Financial Information */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Financial Information</h2>
          <div style={styles.grid_finance}>


            <div style={styles.formGroup}>
              <label style={styles.label}>PO Number <span style={styles.mandat}>*</span></label>
              <input
                type="text"
                name="PONumber"
                value={formData.PONumber}
                onChange={handleChange}
                style={styles.input}
                placeholder="Enter PO Number"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>PO Date <span style={styles.mandat}>*</span></label>
              <input
                type="date"
                name="PODate"
                value={formData.PODate}
                onChange={handleChange}
                style={styles.input}
              />
            </div>

            <div style={styles.grid}>
              <SearchableDropdown
                label="Vendor Code"
                placeholder="Search vendor by name or code..."
                value={formData.vendorCode}
                onChange={handleChange}
                options={vendors.map(ven => ({
                  value: ven.vendorCode,
                  label: `${ven.vendorName} (${ven.vendorCode})`,

                  vendorName: ven.vendorName,
                  vendorCode: ven.vendorCode,

                }))}
                displayKey="label"
                valueKey="value"
                searchKeys={['label', 'vendorCode', 'vendorName']}
                style={{ name: 'vendorCode' }}
              />

              {fetchingEmployee && (
                <span style={styles.hintText}>Loading vendor details...</span>
              )}




            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Unit Price</label>
              <input
                type="text"
                name="unitprice"
                value={formData.unitprice}
                onChange={handleChange}
                style={styles.input}
                placeholder="Enter Unit Price"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>GST Value</label>
              <input
                type="text"
                name="GSTvalue"
                value={formData.GSTvalue}
                onChange={handleChange}
                style={styles.input}
                placeholder="Enter GST Value"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Total Cost</label>
              <input
                type="text"
                name="totalcost"
                value={formData.totalcost}
                onChange={handleChange}
                style={styles.input}
                placeholder="Enter Total Cost"
              />
            </div>

          </div>
        </div>

        {/* SECTION 4: Specifications */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Specifications</h2>
          <div style={styles.grid}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Processor</label>
              <input
                type="text"
                name="processor"
                value={formData.processor}
                onChange={handleChange}
                style={styles.input}
                placeholder="e.g., Intel i7, M1 Pro"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>RAM</label>
              <input
                type="text"
                name="RAM"
                value={formData.RAM}
                onChange={handleChange}
                style={styles.input}
                placeholder="e.g., 16GB, 32GB"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>HDD / SSD</label>
              <input
                type="text"
                name="HDD"
                value={formData.HDD}
                onChange={handleChange}
                style={styles.input}
                placeholder="e.g., 512GB SSD, 1TB HDD"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Monitor (inches)</label>
              <input
                type="text"
                name="Monitor"
                value={formData.Monitor}
                onChange={handleChange}
                style={styles.input}
                placeholder="e.g., 15.6"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Storage</label>
              <input
                type="text"
                name="storage"
                value={formData.storage}
                onChange={handleChange}
                style={styles.input}
                placeholder="e.g., 1TB, 2TB"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Operating System</label>
              <input
                type="text"
                name="OS"
                value={formData.OS}
                onChange={handleChange}
                style={styles.input}
                placeholder="e.g., Windows 11, macOS"
              />
            </div>
          </div>
        </div>

        {/* Form Actions */}
        <div style={styles.buttonGroup}>
          <button
            type="button"
            onClick={() => navigate('/assetdetails')}
            style={styles.cancelButton}
          >
            Cancel
          </button>
          <button
            type="submit"
            style={styles.submitButton}
            disabled={loading || generatingAssetID}
          >
            {loading ? 'Saving...' : (isEditing ? 'Update Asset' : 'Create Asset')}
          </button>
        </div>
      </form>
    </div>
  );
}

const styles = {
  container: {
    // padding: '24px',
    // maxWidth: '1400px',
    // margin: '0 auto',
    padding: '4px',
  },
  title: {
    fontSize: '20px',
    //  fontSize: '28px',
    color: '#0f172a',
    marginBottom: '24px',
  },
  editBanner: {
    backgroundColor: '#fef3c7',
    color: '#92400e',
    padding: '12px 16px',
    borderRadius: '8px',
    marginBottom: '16px',
    fontWeight: '500',
    border: '1px solid #fcd34d',
  },
  form: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
  },
  section: {
    marginBottom: '32px',
    paddingBottom: '24px',
    borderBottom: '1px solid #e2e8f0',
  },
  sectionTitle: {
    fontSize: '18px',
    color: '#1e293b',
    marginBottom: '16px',
    fontWeight: '600',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '16px',
  },
  grid_finance: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, minmax(280px, 1fr))',
    gap: '16px',
  },
  formGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
  label: {
    fontSize: '11px',
    fontWeight: '600',
    color: '#334155',
  },
  input: {
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid #d1d5db',
    fontSize: '11px',
    outline: 'none',
    transition: 'border-color 0.2s',
    backgroundColor: '#ffffff',
  },
  inputDisabled: {
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid #e5e7eb',
    fontSize: '11px',
    outline: 'none',
    backgroundColor: '#f3f4f6',
    color: '#6b7280',
    cursor: 'not-allowed',
  },
  hintText: {
    fontSize: '11px',
    color: '#6b7280',
    fontStyle: 'italic',
  },
  successText: {
    fontSize: '11px',
    color: '#059669',
    fontWeight: '500',
  },
  select: {
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid #d1d5db',
    fontSize: '11px',
    outline: 'none',
    backgroundColor: '#fff',
    cursor: 'pointer',
  },
  textarea: {
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid #d1d5db',
    fontSize: '11px',
    outline: 'none',
    fontFamily: 'inherit',
    resize: 'vertical',
  },
  generateBtn: {
    padding: '10px 16px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#2563eb',
    color: '#fff',
    fontSize: '11px',
    fontWeight: '600',
    transition: 'background-color 0.2s',
  },
  buttonGroup: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '12px',
    marginTop: '24px',
    paddingTop: '16px',
    borderTop: '1px solid #e2e8f0',
  },
  cancelButton: {
    padding: '10px 24px',
    borderRadius: '8px',
    border: '1px solid #d1d5db',
    backgroundColor: '#fff',
    color: '#475569',
    cursor: 'pointer',
    fontSize: '11px',
    fontWeight: '500',
  },
  submitButton: {
    padding: '10px 24px',
    borderRadius: '8px',
    border: 'none',
    backgroundColor: '#2563eb',
    color: '#fff',
    cursor: 'pointer',
    fontSize: '11px',
    fontWeight: '600',
  },
  loadingContainer: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '300px',
    gap: '16px',
  },
  spinner: {
    width: '40px',
    height: '40px',
    border: '4px solid #e2e8f0',
    borderTopColor: '#2563eb',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  hintText1: {
    fontSize: '11px',
    color: '#64748b',
    fontStyle: 'italic',
    marginTop: '2px',
  },
  inputDisabled1: {
    padding: '10px 12px',
    borderRadius: 8,
    border: '1px solid #e5e7eb',
    fontSize: 11,
    backgroundColor: '#f3f4f6',
    color: '#374151',
    cursor: 'not-allowed',
  },
  mandat: {
    color: '#f70505',
  }
};

// Add animation
const styleSheet = document.createElement("style");
styleSheet.textContent = `
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
`;
document.head.appendChild(styleSheet);