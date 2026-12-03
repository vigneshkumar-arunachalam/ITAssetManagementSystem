import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import API_URLS from '../config/api';

const AssetType = [{ id: '1', name: 'Laptop' }, { id: '2', name: 'Desktop' }, { id: '3', name: 'Printer' }, { id: '4', name: 'Barcode Scanner' }, { id: '5', name: 'HHT Device' }, { id: '6', name: 'Projector' }, { id: '7', name: 'Kodak Scanner' }, { id: '8', name: 'Server' }, { id: '9', name: 'CCTV' }, { id: '10', name: 'Biometric' }, { id: '11', name: 'Video Conference' }, { id: '12', name: 'UPS' }, { id: '13', name: 'Firewall' }, { id: '14', name: 'Thermal Printer' }];
const SoftwareType = [{ id: '1', name: 'WEBEX' }, { id: '2', name: 'Softlink' }, { id: '3', name: 'SAP' }, { id: '4', name: 'CRM' }, { id: '5', name: 'KT GPS' }, { id: '6', name: 'FT Sim Tracking' }, { id: '7', name: 'WMS' }, { id: '8', name: 'Other' }];
const issueForList = [{ id: '1', name: 'Self' }, { id: '2', name: 'Other' }];
const userpriority = [{ id: '1', name: 'High' }, { id: '2', name: 'Medium' }, { id: '3', name: 'Low' }];
const INITIAL_HARDWAREISSUE = [{ id: '1', name: 'RAM Issue' }, { id: '2', name: 'SSD Issue' }, { id: '3', name: 'Motherboard Issue' }, { id: '4', name: 'Power Supply Issue' }, { id: '5', name: 'Display Issue' }, { id: '6', name: 'Keyboard Issue' }, { id: '7', name: 'Mouse Issue' }, { id: '8', name: 'Battery Issue' }, { id: '9', name: 'Other' }];
const INITIAL_SOFTWAREISSUE = [{ id: '1', name: 'SAP Issue' }, { id: '2', name: 'CRM Issue' }, { id: '3', name: 'WEBEX Issue' }, { id: '4', name: 'Softlink Issue' }, { id: '5', name: 'Other' }];

//date function
const getFormattedDate = (daysToAdd = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + daysToAdd);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}


export default function CreateTicket({ onCancel, onSuccess }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    ticketTypeID: '', subCategoryId: '',
    otherCategoryName: '', issueSubject: '', locationId: '',
    issueFor: '', issueForDescription: '', assetID: '',
    hardwareTypeID: '', softwareTypeID: '', assetTypeDescription: '',
    hardwareIssueTypeid: '', softwareIssueTypeid: '', issueTypeDescription: '',
    generalDescription: '', userPriorityId: '',
    expectedClosingDate: getFormattedDate(1),
    ITPriorityId: '',
    ITClosingDate: getFormattedDate(3),

  });
  const empCODE = localStorage.getItem('employeeCode');
  console.log('Employee ID from localStorage:', empCODE);

  const [locations, setLocations] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [assetTypes, setAssetTypes] = useState([]);
  const [ticketCategories, setTicketCategories] = useState([]);
  const [assetIDListByEmployeeCode, setAssetIDListByEmployeeCode] = useState([]);
  const [fetchingEmployee, setFetchingEmployee] = useState(false);
  const [masterLoading, setMasterLoading] = useState(false);
  const [subCategoryList, setSubCategoryList] = useState([]);
  const isEditing = !!id;



  // Fetch master data
  useEffect(() => {
    const fetchMasterData = async () => {
      try {
        setMasterLoading(true);
        const [locationsRes, employeesRes, assetTypesRes, getAssetByEmployeeCodeRes, ticketCategoriesRes] = await Promise.all([
          axios.get(API_URLS.locations),

          axios.get(API_URLS.employeesDropdown),
          axios.get(API_URLS.assettypes),
          axios.get(API_URLS.getAssetByEmployeeId(empCODE)),
          axios.get(API_URLS.getTicketCategories)
        ]);

        setLocations(locationsRes.data.data || []);
        console.log('Locations:', locationsRes.data.data || []);
        setEmployees(employeesRes.data.data || []);
        console.log('Employees:', employeesRes.data.data || []);
        setAssetTypes(assetTypesRes.data.data || []);
        console.log('Asset Types:', assetTypesRes.data.data || []);
        setAssetIDListByEmployeeCode(getAssetByEmployeeCodeRes.data.data || []);
        console.log('getAssetByEmployeeCodeRes:', getAssetByEmployeeCodeRes.data.data || []);
        setTicketCategories(ticketCategoriesRes.data.data || []);
        console.log('Ticket Categories:', ticketCategoriesRes.data.data || []);

      } catch (error) {
        console.error('❌ Error fetching master data:', error);
        alert('Failed to load dropdown data. Please check console for details.');
      } finally {
        setMasterLoading(false);
      }
    };

    fetchMasterData();
  }, []);






  useEffect(() => {
    // 1. If no category is selected, clear the list and stop
    if (!formData.ticketTypeID) {
      setSubCategoryList([]);
      return;
    }
    axios.get(API_URLS.getTicketCategories)
    // 2. Define a clean async function inside useEffect
    const fetchSubCategories = async () => {
      try {
        const response = await axios.get(API_URLS.getTicketSubCategories,
          {
            params: {
              ticketCategoryId: formData.ticketTypeID,
            },
          }
        );

        setSubCategoryList(response.data?.data || []);
      } catch (error) {
        console.error('Failed to fetch sub-categories:', error);
        setSubCategoryList([]);
      }
    };

    fetchSubCategories();
  }, [formData.ticketTypeID]);

  console.log('Sub Category List:', subCategoryList);


  //   const selectedAssetObj = setAssetIDListByEmployeeCode.find(
  //   (item) => item.id === Number(assetIDListByEmployeeCode)
  // );
  //console.log('Selected Asset Object:', selectedAssetObj);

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
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: type === 'checkbox' ? checked : value
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
  };
  useEffect(() => {
    if (isEditing) return;

    if (masterLoading) return;

    if (formData.assetTypeID) {
      // Build what the expected prefix should be
      const assetType = assetTypes.find(t => String(t.id) === String(formData.assetTypeID));


      if (!assetType) return;

      const typeShort = assetType.assetTypeShortName || assetType.assetTypeCode;


      if (!typeShort) return;

      const expectedPrefix = `${typeShort}-`;

      // Regenerate if assetID is empty OR doesn't match the expected prefix
      if (!formData.assetID || !formData.assetID.startsWith(expectedPrefix)) {
        console.log('🔄 Auto-regenerating Asset ID via useEffect');
        //  generateAssetID(formData.assetTypeID);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.assetTypeID, assetTypes, locations, isEditing, masterLoading]);

  // Get the currently selected sub-category ID

  const selectedSubCategory = subCategoryList.find((sub) => String(sub.id) === String(formData.subCategoryId));
  console.log('Selected Sub Category:', selectedSubCategory);
  // check if 'Hardware-others' or 'Software-others' is selected

  const isOtherSelected = selectedSubCategory?.subCategoryName === 'Hardware-Others' ||
    selectedSubCategory?.subCategoryName === 'Software-Others';
  console.log('isOtherSelected:', isOtherSelected);
  return (
    <div style={styles.container}>
      <h1 style={styles.title}>{isEditing ? '✏️ Edit Ticket' : '➕ Add New Ticket'}</h1>

      {isEditing && (
        <div style={styles.editBanner}>
          ⚠️ Editing Asset: <strong>{formData.assetID}</strong> - Make changes and click "Update Asset"
        </div>
      )}

      <form onSubmit={handleSubmit} style={styles.form}>
        {/* SECTION 1: Ticket Information */}
        <div style={styles.section}>
          <h2 style={styles.sectionTitle}>Ticket Information</h2>
          <div style={styles.grid}>


            <div style={styles.formGroup}>
              <label style={styles.label}>Ticket Category <span style={styles.mandat}>*</span></label>
              <select
                name="ticketTypeID"
                value={formData.ticketTypeID}
                onChange={handleChange}
                style={styles.select}
                required
              >
                <option value="">Select Ticket Type</option>
                {ticketCategories.map(type => (
                  <option key={type.id} value={type.id}>
                    {type.categoryName}
                  </option>
                ))}
              </select>
            </div>


            {subCategoryList.length > 0 && (
              <div style={styles.formGroup}>
                <label style={styles.label}>
                  Ticket Sub Category <span style={styles.mandat}>*</span>
                </label>
                <select style={styles.select}
                  value={formData.subCategoryId || ''}
                  onChange={(e) => {
                    const selectedId = e.target.value;
                    setFormData((prev) => ({
                      ...prev,
                      subCategoryId: selectedId,
                      otherCategoryName: '' // Reset otherCategoryName when a sub-category is selected
                    }));
                  }}
                >
                  <option value="">Select Type</option>
                  {subCategoryList.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.subCategoryName}
                    </option>
                  ))}
                </select>
              </div>
            )}


            {isOtherSelected && (
              <div style={styles.formGroup}>
                <label style={styles.label}>Other Category Name <span style={styles.mandat}>*</span></label>
                <input
                  type="text"
                  name="otherCategoryName"
                  value={formData.otherCategoryName}
                  onChange={(e) => setFormData(prev => ({ ...prev, otherCategoryName: e.target.value }))}
                  style={styles.input}
                  placeholder="Enter Other Category Name"
                />
              </div>
            )}





            <div style={styles.formGroup}>
              <label style={styles.label}>Asset Type Description </label>
              <input
                type="text"
                name="assetTypeDescription"
                value={formData.assetTypeDescription}
                onChange={handleChange}
                style={styles.input}
                placeholder="Enter Asset Type Description"
              />
            </div>




            <div style={styles.formGroup}>
              <label style={styles.label}>Issue Subject</label>
              <input
                type="text"
                name="issueSubject"
                value={formData.issueSubject}
                onChange={handleChange}
                style={styles.input}
                placeholder="Enter Issue Subject"
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Location<span style={styles.mandat}>*</span></label>
              <select
                name="locationId"
                value={formData.locationId}
                onChange={handleChange}
                style={styles.select}
                required
              >
                <option value="">Select Location</option>
                {locations.map(type => (
                  <option key={type.id} value={type.id}>
                    {type.locationName}
                  </option>
                ))}
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Issue For<span style={styles.mandat}>*</span></label>
              <select
                name="issueFor"
                value={formData.issueFor}
                onChange={handleChange}
                style={styles.select}
                required
              >
                <option value="">Select Issue For</option>
                {issueForList.map(type => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Issue For Description </label>
              <input
                type="text"
                name="issueForDescription"
                value={formData.issueForDescription}
                onChange={handleChange}
                style={styles.input}
                placeholder="Enter Issue For Description"
              />
            </div>


            <div style={styles.formGroup}>
              <label style={styles.label}>ASSETID<span style={styles.mandat}>*</span></label>
              <select
                name="assetID"
                value={formData.assetID}
                onChange={handleChange}
                style={styles.select}
                required
              >
                <option value="">Select ASSETID</option>
                {assetIDListByEmployeeCode.map(asset => (

                  <option key={asset.id} value={asset.id}>
                    {asset.assetID} - {asset.brand} {asset.model} ({asset.assetType?.assetTypeName})
                  </option>
                ))}
              </select>
            </div>


            <div style={styles.formGroup}>
              <label style={styles.label}>Hardware Type <span style={styles.mandat}>*</span></label>
              <select
                name="hardwareTypeID"
                value={formData.hardwareTypeID}
                onChange={handleChange}
                style={styles.select}
                required
              >
                <option value="">Select Hardware Type</option>
                {AssetType.map(type => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Software Type <span style={styles.mandat}>*</span></label>
              <select
                name="softwareTypeID"
                value={formData.softwareTypeID}
                onChange={handleChange}
                style={styles.select}
                required
              >
                <option value="">Select Software Type</option>
                {SoftwareType.map(type => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>





            <div style={styles.formGroup}>
              <label style={styles.label}>HardwareIssue Type<span style={styles.mandat}>*</span></label>
              <select
                name="hardwareIssueTypeid"
                value={formData.hardwareIssueTypeid}
                onChange={handleChange}
                style={styles.select}
                required
              >
                <option value="">Select Hardware Issue Type</option>
                {INITIAL_HARDWAREISSUE.map(type => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>SoftwareIssue Type<span style={styles.mandat}>*</span></label>
              <select
                name="softwareIssueType"
                value={formData.softwareIssueTypeid}
                onChange={handleChange}
                style={styles.select}
                required
              >
                <option value="">Select Software Issue Type</option>
                {INITIAL_SOFTWAREISSUE.map(type => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>


            <div style={styles.formGroup}>
              <label style={styles.label}>Issue Type Description </label>
              <input
                type="text"
                name="issueTypeDescription"
                value={formData.issueTypeDescription}
                onChange={handleChange}
                style={styles.input}
                placeholder="Enter Issue Type Description"
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>General Description </label>
              <input
                type="text"
                name="generalDescription"
                value={formData.generalDescription}
                onChange={handleChange}
                style={styles.input}
                placeholder="Enter General Description"
              />
            </div>


            <div style={styles.formGroup}>
              <label style={styles.label}>User Priority<span style={styles.mandat}>*</span></label>
              <select
                name="userPriorityId"
                value={formData.userPriorityId}
                onChange={handleChange}
                style={styles.select}
                required
              >
                <option value="">Select User Priority</option>
                {userpriority.map(type => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Expected Closing Date </label>
              <input
                type="date"
                name="expectedClosingDate"
                value={formData.expectedClosingDate}
                onChange={handleChange}
                style={styles.input}

              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>IT Priority<span style={styles.mandat}>*</span></label>
              <select
                name="ITPriorityId"
                value={formData.ITPriorityId}
                onChange={handleChange}
                style={styles.select}
                required
              >
                <option value="">Select IT Priority</option>
                {userpriority.map(type => (
                  <option key={type.id} value={type.id}>
                    {type.name}
                  </option>
                ))}
              </select>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>IT Closing Date </label>
              <input
                type="date"
                name="ITClosingDate"
                value={formData.ITClosingDate}
                onChange={handleChange}
                style={styles.input}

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
            disabled={loading}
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