import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import API_URLS from '../config/api';

const issueForList = [{ id: '1', name: 'Self' }, { id: '2', name: 'Other' }];
const userpriority = [{ id: '1', name: 'High' }, { id: '2', name: 'Medium' }, { id: '3', name: 'Low' }];


//date function
const getFormattedDate = (daysToAdd = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + daysToAdd);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

const isLaptopOrDesktop = (subCategory) =>
  ['laptop', 'desktop'].includes(
    String(subCategory?.subCategoryName || '').trim().toLowerCase()
  );

export default function CreateTicket() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    ticketTypeID: '', ticketSubCategoryId: '',
    otherCategoryName: '', issueSubject: '', locationId: '',
    issueFor: '', issueForDescription: '', assetID: '',
    hardwareTypeID: '', softwareTypeID: '', assetTypeDescription: '',
    issueTypeId: '', issueTypeDescription: '',
    generalDescription: '', userPriorityId: '',
    expectedClosingDate: getFormattedDate(1),
    ITPriorityId: '', otherAssetTypeDescription: '', generalDetail: '',
    ITClosingDate: getFormattedDate(3),

  });
  const empCODE = localStorage.getItem('employeeCode');
  console.log('Employee ID from localStorage:', empCODE);

  const [locations, setLocations] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [assetTypes, setAssetTypes] = useState([]);
  const [ticketCategories, setTicketCategories] = useState([]);
  const [subCategoryList, setSubCategoryList] = useState([]);
  const [issueTypeList, setIssueTypeList] = useState([]);
  const [assetIDListByEmployeeCode, setAssetIDListByEmployeeCode] = useState([]);
  const [fetchingEmployee, setFetchingEmployee] = useState(false);
  const [masterLoading, setMasterLoading] = useState(false);
  const [selectedIssueObj, setSelectedIssueObj] = useState(null);
  const [otherSelectedIssueBool, setOtherSelectedIssueBool] = useState(false);
  const [hardwareCategoryBool, setHardwareCategory] = useState(false);
  const [softwareCategoryBool, setSoftwareCategory] = useState(false);
  const [generalCategoryBool, setGeneralCategory] = useState(false);
  const [issueForFlag, setIssueForFlag] = useState(false);
  const [lapDeskFlag, setLapDeskFlag] = useState(false);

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
        console.log('Employees:', employees);
        setAssetTypes(assetTypesRes.data.data || []);
        console.log('Asset Types:', assetTypesRes.data.data || []);
        setAssetIDListByEmployeeCode(getAssetByEmployeeCodeRes.data.data[0].assetID || []);
        console.log('getAssetByEmployeeCodeRes:', getAssetByEmployeeCodeRes.data.data[0].assetID || []);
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

  useEffect(() => {
    if (!formData.ticketTypeID || !formData.ticketSubCategoryId) {
      setIssueTypeList([]);
      return;
    }
    const fetchIssueTypes = async () => {
      try {
        const res = await axios.get(API_URLS.getTicketIssueTypes, {
          params: {
            ticketCategoryId: formData.ticketTypeID,
            ticketSubCategoryId: formData.ticketSubCategoryId,
          },

        });
        setIssueTypeList(res.data?.data || []);

      } catch (error) {
        console.log("error fetching issue types", error);
        setIssueTypeList([]);
      }
    };
    fetchIssueTypes();


  }, [formData.ticketTypeID, formData.ticketSubCategoryId])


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
      console.log("fetchingEmployee", fetchingEmployee)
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

  //1st dropdown=category dropdown
  const handleCategoryChange = (e) => {
    const categoryId = e.target.value;
    setIssueForFlag(false);
    setLapDeskFlag(false);
    if (categoryId === '1') {
      setHardwareCategory(true);
      setSoftwareCategory(false);
      setGeneralCategory(false);
    } else if (categoryId === '2') {
      setHardwareCategory(false);
      setSoftwareCategory(true);
      setGeneralCategory(false);

    } else {
      setHardwareCategory(false);
      setSoftwareCategory(false);
      setGeneralCategory(true)

    }
    setFormData((prev) => ({
      ...prev,
      ticketTypeID: e.target.value,
      ticketSubCategoryId: '',
      issueFor: '',
      issueForDescription: '',
      assetTypeDescription: '',
      issueTypeId: '',
      userPriorityId: ''

    }));
  }

  //2nd dropdown:sub-category
  const handleSubCategoryChange = (e) => {
    const lapDesktopValue = e.target.value;

    if (lapDesktopValue == 1 || lapDesktopValue == 2) {
      setLapDeskFlag(true);
    } else {
      setLapDeskFlag(false);
    }
    console.log("setLapDeskFlag", lapDeskFlag)
    setFormData((prev) => ({
      ...prev,
      ticketSubCategoryId: e.target.value,
      assetTypeDescription: '',
      issueTypeId: '',
      issueTypeDescription: '',
      userPriorityId: '',
      otherCategoryName: '',

    }))
  }
  //3rd Dropdown: issue type+ auto -fill priority

  // handle issue type change event
  const handleIssueTypeChange = (e) => {
    const issueId = e.target.value;
    //1.find the full object from issueTypeList

    const fullObject = issueTypeList.find((item) => String(item.id) === String(issueId)) || null;

    // store full object
    setSelectedIssueObj(fullObject.issueTypeName);
    console.log("selected selectedIssueObj", selectedIssueObj);
    console.log("selected issue full object", fullObject.issueTypeName);

// Calculate ITClosingDate by adding ITClosingDay to today's date
  const daysToAdd = fullObject?.ITClosingDay ?? 2;
  const calculatedClosingDate = fullObject ? getFormattedDate(daysToAdd) : '';

  // match priority
   const matchedPriorityObj=userpriority.find(
    (p)=>p.name.toLowerCase()===fullObject?.priority?.toLowerCase()
   );
   console.log("matched priority",matchedPriorityObj);

   const autoPriorityId=matchedPriorityObj?matchedPriorityObj.id:'';
   console.log("autoPriorityId",autoPriorityId);

    if (fullObject?.issueTypeName === 'Other') {
      setOtherSelectedIssueBool(true);
      console.log("otherSelectedIssueBool-inside if", otherSelectedIssueBool);

    } else {
      setOtherSelectedIssueBool(false);
      console.log("otherSelectedIssueBool-outside if", otherSelectedIssueBool)
    }

    // update form data as usual
    setFormData((prev) => ({
      ...prev,
      issueTypeId: issueId,
      issueTypeDescription: '',
      userPriorityId: fullObject?.userPriorityId || '',
      ITPriorityId:autoPriorityId,
      ITClosingDate: calculatedClosingDate,
    }))

  }

  //4t dropdown choose for others dropdown
  const handleIssueForChange = (e) => {
    const issueFor = e.target.value;
    if (issueFor === '2') {
      setIssueForFlag(true);
    } else {
      setIssueForFlag(false);
    }

    const selectedSubCategory = subCategoryList.find(
      (sub) => String(sub.id) === String(formData.ticketSubCategoryId)
    );
    const clearSubCategory =
      issueFor === '1' &&
      formData.ticketSubCategoryId &&
      !isLaptopOrDesktop(selectedSubCategory);

    if (clearSubCategory) {
      setLapDeskFlag(false);
    }

    setFormData((prev) => ({
      ...prev,
      issueFor,
      ...(clearSubCategory && {
        ticketSubCategoryId: '',
        issueTypeId: '',
        issueTypeDescription: '',
        userPriorityId: '',
        otherCategoryName: '',
      }),
    }));
  }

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

  const selectedSubCategory = subCategoryList.find((sub) => String(sub.id) === String(formData.ticketSubCategoryId));
  const visibleSubCategoryList = formData.ticketTypeID === '1' && formData.issueFor === '1'
    ? subCategoryList.filter(isLaptopOrDesktop)
    : subCategoryList;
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
                onChange={handleCategoryChange}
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


            {
              generalCategoryBool === false && hardwareCategoryBool===true &&(
                <div style={styles.formGroup}>
                  <label style={styles.label}>Issue For</label>
                  <select
                    name="issueFor"
                    value={formData.issueFor}
                    onChange={handleIssueForChange}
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
              )
            }







            {visibleSubCategoryList.length > 0 && generalCategoryBool === false && (
              <div style={styles.formGroup}>
                <label style={styles.label}>
                  Ticket Sub Category <span style={styles.mandat}>*</span>
                </label>
                <select style={styles.select}
                  value={formData.ticketSubCategoryId || ''}
                  onChange={handleSubCategoryChange}
                >
                  <option value="">Select Type</option>
                  {visibleSubCategoryList.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.subCategoryName}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {
              hardwareCategoryBool === true && generalCategoryBool === false && lapDeskFlag === true && (
                <div style={styles.formGroup}>
                  <label style={styles.label}>ASSETID</label>
                  <input
                    type="text"
                    name="assetID"
                    value={assetIDListByEmployeeCode}

                    style={styles.inputDisabled}

                  />

                </div>
              )
            }

            {isOtherSelected && generalCategoryBool === false && (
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

            {issueTypeList.length > 0 && generalCategoryBool === false && (
              <div style={styles.formGroup}>
                <label style={styles.label}>
                  Issue Type<span style={styles.mandat}>*</span>
                </label>
                <select style={styles.select}
                  value={formData.issueTypeId || ''}
                  onChange={handleIssueTypeChange}
                >
                  <option value="">Select Type</option>
                  {issueTypeList.map((sub) => (
                    <option key={sub.id} value={sub.id}>
                      {sub.issueTypeName}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {
              otherSelectedIssueBool === true && generalCategoryBool === false && (
                <div style={styles.formGroup}>
                  <label style={styles.label}>Other Issue Description </label>
                  <input
                    type="text"
                    name="otherAssetTypeDescription"
                    value={formData.otherAssetTypeDescription}
                    onChange={handleChange}
                    style={styles.input}
                    placeholder="Enter Asset Type Description"
                  />
                </div>

              )
            }








            


            {
              generalCategoryBool === false && (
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
              )
            }


            {
              generalCategoryBool === false && (
                <div style={styles.formGroup}>
                  <label style={styles.label}>User Priority</label>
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
              )
            }


            {
              generalCategoryBool === false && (
                <div style={styles.formGroup}>
                  <label style={styles.label}>User Expected Closing Date </label>
                  <input
                    type="date"
                    name="expectedClosingDate"
                    value={formData.expectedClosingDate}
                    onChange={handleChange}
                    style={styles.input}

                  />
                </div>
              )
            }

            {
              generalCategoryBool === false && (
                <div style={styles.formGroup}>
                  <label style={styles.label}>IT Priority</label>
                  <select
                    name="ITPriorityId"
                    value={formData.ITPriorityId}
                    onChange={handleChange} disabled
                    style={{...styles.select,backgroundColor:'#f3f4f6',cursor:'not-allowed'}}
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
              )
            }

            {
              generalCategoryBool === false && (
                <div style={styles.formGroup}>
                  <label style={styles.label}>IT Closing Date </label>
                  <input
                    type="date"
                    name="ITClosingDate"
                    value={formData.ITClosingDate}
                    onChange={handleChange} disabled
                    style={{...styles.input,backgroundColor:'#f3f4f6',cursor:'not-allowed'}}

                  />
                </div>

              )
            }
            {
              generalCategoryBool === false && (
                <div style={styles.formGroup}>
                  <label style={styles.label}>Issue Subject<span style={styles.mandat}>*</span></label>
                  {/* <input
                    type="text"
                    name="issueSubject"
                    value={formData.issueSubject}
                    onChange={handleChange}
                    style={styles.input}
                    placeholder="Enter Issue Subject"
                  /> */}

                   <textarea
                    name="issueSubject"
                    value={formData.issueSubject}
                    onChange={handleChange}
                    style={styles.textarea}
                    rows="3"
                    placeholder="Enter Issue Subject"
                  />
                </div>
              )
            }

            {
              generalCategoryBool === true && (
                <div style={styles.formGroup}>
                  <label style={styles.label}>General Detail </label>


                  <textarea
                    name="generalDetail"
                    value={formData.generalDetail}
                    onChange={handleChange}
                    style={styles.textarea}
                    rows="3"
                    placeholder="Any detail..."
                  />
                </div>

              )
            }


            {
              generalCategoryBool === true && (
                <div style={styles.formGroup}>

                </div>

              )
            }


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