import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import API_URLS from '../config/api';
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



export default function CreateTicket() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    ticketTypeID: '',
    ticketSubCategoryId: '',
    assetID: '',
    issueTypeId: '',
    otherIssueDescription: '',
    locationId: '',
    remark: '',
    userPriorityId: '',
    expectedClosingDate: getFormattedDate(1),
    ITPriorityId: '',
    ITClosingDate: getFormattedDate(3),
    ITResourceId: '',
    generalRequirement: '',


  });
  const empCODE = localStorage.getItem('employeeCode');
  console.log('Employee ID from localStorage:', empCODE);

  const [locations, setLocations] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [assetTypes, setAssetTypes] = useState([]);
  const [ticketCategories, setTicketCategories] = useState([]);
  const [subCategoryList, setSubCategoryList] = useState([]);
  const [issueTypeList, setIssueTypeList] = useState([]);
  const [fetchingEmployee, setFetchingEmployee] = useState(false);
  const [masterLoading, setMasterLoading] = useState(false);
  const [selectedIssueObj, setSelectedIssueObj] = useState(null);
  const [otherSelectedIssueBool, setOtherSelectedIssueBool] = useState(false);
  const [hardwareCategoryBool, setHardwareCategory] = useState(false);
  const [softwareCategoryBool, setSoftwareCategory] = useState(false);
  const [generalCategoryBool, setGeneralCategory] = useState(false);
  const [categoryBool, setCategory] = useState(false);
  const [lapDeskFlag, setLapDeskFlag] = useState(false);
  const [SLAFlag, setSLAFlag] = useState(false);

  const [itResourceList, setITResourceList] = useState([]);

  const isEditing = !!id;
  const VEERAMANI_ID = '6480';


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
        //  console.log('Locations:', locationsRes.data.data || []);
        setEmployees(employeesRes.data.data || []);
        console.log('Employees:', employees);
        setAssetTypes(assetTypesRes.data.data || []);
        //  console.log('Asset Types:', assetTypesRes.data.data || []);
        const assetID = getAssetByEmployeeCodeRes.data?.data?.[0]?.assetID || '';
        setFormData((prev) => ({ ...prev, assetID }));
        //  console.log('getAssetByEmployeeCodeRes:', getAssetByEmployeeCodeRes.data.data[0].assetID || []);
        setTicketCategories(ticketCategoriesRes.data.data || []);
        //  console.log('Ticket Categories:', ticketCategoriesRes.data.data || []);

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

  // console.log('Sub Category List:', subCategoryList);

  useEffect(() => {
    if (!formData.ticketTypeID || !formData.ticketSubCategoryId) {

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

  // 1. load categories & IT resources on page load

  useEffect(() => {
    axios.get(API_URLS.getTicketSubCategories)
      .then((res) => setTicketCategories(res.data?.data || []))
      .catch((err) => console.error(err));

    axios.get(API_URLS.getITResources)
      .then((res) => setITResourceList(res.data?.data || []))
      .catch((err) => console.log(err));
  }, [])


  // auto -assign IT Resource by location when category is Hardware('1)

  const defaultHardwareLeadByLocation = {
    '142': '6363', // Chennai -> Srinivasan Baskaran
    '147': '6627', // Coimbatore -> David Gunasekar Jesuraj
  };

  useEffect(() => {
    if (String(formData.ticketTypeID) === '1' && formData.locationId && itResourceList.length > 0) {
      const selectedSub = subCategoryList.find(
        (item) => String(item.id) === String(formData.ticketSubCategoryId)
      );

      // If Biometric is selected, always keep David (6627)
      if (selectedSub?.subCategoryName === 'Biometric') {
        setFormData((prev) => ({ ...prev, ITResourceId: '6627' }));
        return;
      }

      // Otherwise auto-select Srinivasan for Chennai (142) or David for Coimbatore (147)
      const locId = String(formData.locationId);
      const preferredId = defaultHardwareLeadByLocation[locId] || '6627';

      setFormData((prev) => ({
        ...prev,
        ITResourceId: preferredId,
      }));
    }
  }, [formData.ticketTypeID, formData.locationId, formData.ticketSubCategoryId, subCategoryList, itResourceList]);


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
      //  console.log("fetchingEmployee", fetchingEmployee)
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
      console.log("fetchingEmployee", fetchingEmployee);
    }
  };



  //1st dropdown=category dropdown
  const handleCategoryChange = (e) => {
    const categoryId = e.target.value;


    setLapDeskFlag(false);


    if (categoryId === '1' || categoryId === '2' || categoryId === '3') {
      setCategory(true);
    } else {
      setCategory(false);
    }
    let autoITResource = '';
    if (categoryId === '1') {
      setHardwareCategory(true);
      setSoftwareCategory(false);
      setGeneralCategory(false);
      autoITResource = defaultHardwareLeadByLocation[String(formData.locationId)]
    } else if (categoryId === '2') {
      setHardwareCategory(false);
      setSoftwareCategory(true);
      setGeneralCategory(false);

    } else {
      setHardwareCategory(false);
      setSoftwareCategory(false);
      setGeneralCategory(true);
      console.log("softwareCategoryBool", softwareCategoryBool)
      autoITResource = VEERAMANI_ID;

    }
    setFormData((prev) => ({
      ...prev,
      ticketTypeID: e.target.value,
      ticketSubCategoryId: '',
      ITResourceId: autoITResource,
      issueTypeId: '',
      userPriorityId: '',


    }));
  }

  //2nd dropdown:sub-category

  const handleSubCategoryChange = (e) => {
    const subId = e.target.value;
    setOtherSelectedIssueBool(false);

    if (subId == 1 || subId == 2) {
      setLapDeskFlag(true);
    } else {
      setLapDeskFlag(false);
    }

    const selectedSub = subCategoryList.find(
      (item) => String(item.id) === String(subId)
    );
    console.log('selectedSub = multiple IT assignee', selectedSub);

    // Use ITResourceIds (plural) to match your database column
    const assignedIds = selectedSub?.ITResourceIds
      ? selectedSub.ITResourceIds.split(',').map((id) => id.trim())
      : [];

    setFormData((prev) => {
      let updatedITResource = prev.ITResourceId;

      if (String(prev.ticketTypeID) === '2') {
        // Software: Pick first mapped engineer (e.g., Hari for WEBEX, Parthiban for Softlink)
        updatedITResource = assignedIds.length > 0 ? assignedIds[0] : '';
      } else if (String(prev.ticketTypeID) === '1') {
        // Hardware: If Biometric (only 1 ID '6627'), lock to David; otherwise keep location lead
        updatedITResource =
          assignedIds.length === 1
            ? assignedIds[0]
            : defaultHardwareLeadByLocation[String(prev.locationId)] || '6627';
      }

      return {
        ...prev,
        ticketSubCategoryId: subId,
        issueTypeId: '',

        userPriorityId: '',
        // ITPriorityId: '',
        // ITClosingDate: '',
        ITResourceId: updatedITResource,
      };
    });
  };

  //3rd Dropdown: issue type+ auto -fill priority

  // handle issue type change event
  const handleIssueTypeChange = (e) => {
    const issueId = e.target.value;
    if (issueId) {
      setSLAFlag(true);
    } else {
      setSLAFlag(false);
    }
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
    const matchedPriorityObj = userpriority.find(
      (p) => p.name.toLowerCase() === fullObject?.priority?.toLowerCase()
    );
    console.log("matched priority", matchedPriorityObj);

    const autoPriorityId = matchedPriorityObj ? matchedPriorityObj.id : '';
    console.log("autoPriorityId", autoPriorityId);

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

      userPriorityId: fullObject?.userPriorityId || '',
      ITPriorityId: autoPriorityId,
      ITClosingDate: calculatedClosingDate,
      ITResourceId: prev.ticketTypeID === '1' && prev.ITResourceId ? prev.ITResourceId
        : (fullObject?.ITResourceId ? String(fullObject.ITResourceId) : prev.ITResourceId),
    }))

  }

  const handleAssetIDChage = (e) => {
    const currentAssetId = e.target.value;    // update form data as usual

    console.log("currentAssetId", currentAssetId);
    setFormData((prev) => ({
      ...prev,
      assetID: currentAssetId

    }))


  }


 
  const handleSubmit = async (e) => {
  e.preventDefault();
      console.log("form submit", formData)
   setLoading(true);
  try {
    const response = await axios.post(API_URLS.getpostSLAMasters,
      formData
    );

    if (response.data?.success) {
      alert('Ticket created successfully!');
      // Optional: reset form or navigate to ticket list
    }
  } catch (error) {
    console.error('Submit error:', error);
    alert(error.response?.data?.message || 'Error creating ticket');
  }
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

  const selectedSubObj = subCategoryList.find(
    (item) => String(item.id) === String(formData.ticketSubCategoryId)
  );

  const allowedSoftwareIds =
    String(formData.ticketTypeID) === '2' && selectedSubObj?.ITResourceIds
      ? selectedSubObj.ITResourceIds.split(',').map((id) => id.trim())
      : [];

  console.log("allowedSoftwareIds", allowedSoftwareIds);

  // Works for BOTH Hardware ('1') and Software ('2')
  const allowedITIds = selectedSubObj?.ITResourceIds
    ? selectedSubObj.ITResourceIds.split(',').map((id) => id.trim())
    : [];

  // If Hardware is selected but sub-category isn't picked yet, still restrict to David (6627) & Srinivasan (6363)
  const filteredITResources =
    allowedITIds.length > 0
      ? itResourceList.filter((emp) => allowedITIds.includes(String(emp.id)))
      : String(formData.ticketTypeID) === '1'
        ? itResourceList.filter((emp) => ['6627', '6363'].includes(String(emp.id)))
        : itResourceList;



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
              <label style={styles.label}> Category <span style={styles.mandat}>*</span></label>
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

            {subCategoryList.length > 0 && generalCategoryBool === false && (
              <div style={styles.formGroup}>
                <label style={styles.label}>
                  Sub Category <span style={styles.mandat}>*</span>
                </label>
                <select style={styles.select}
                  value={formData.ticketSubCategoryId || ''}
                  onChange={handleSubCategoryChange}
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

            {
              hardwareCategoryBool === true && generalCategoryBool === false && lapDeskFlag === true && (
                <div style={styles.formGroup}>
                  <label style={styles.label}>ASSETID</label>
                  <input
                    type="text"
                    name="assetID"
                    value={formData.assetID}
                    onChange={handleAssetIDChage}
                    style={styles.input}
                  />

                </div>
              )
            }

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
                  <label style={styles.label}>Others Issue-Detail </label>
                  <input
                    type="text"
                    name="otherIssueDescription"
                    value={formData.otherIssueDescription}
                    onChange={(e) =>
                      setFormData(prev => ({
                        ...prev,
                        otherIssueDescription: e.target.value
                      }))
                    }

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

                    onChange={(e) =>
                      setFormData(prev => ({
                        ...prev,
                        locationId: e.target.value
                      }))
                    }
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
                  <label style={styles.label}>Remarks<span style={styles.mandat}>*</span></label>
                  <input
                    type="text"
                    name="remark"
                    value={formData.remark}

                    onChange={(e) =>
                      setFormData(prev => ({
                        ...prev,
                        remark: e.target.value
                      }))
                    }
                    style={styles.input}
                    placeholder="Enter Issue Subject"
                  />


                </div>
              )
            }


            {
              generalCategoryBool === false && (
                <div style={styles.formGroup}>
                  <label style={styles.label}> Priority</label>
                  <select
                    name="userPriorityId"
                    value={formData.userPriorityId}

                    onChange={(e) =>
                      setFormData(prev => ({
                        ...prev,
                        userPriorityId: e.target.value
                      }))
                    }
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
                  <label style={styles.label}> Expected Closing Date </label>
                  <input
                    type="date"
                    name="expectedClosingDate"
                    value={formData.expectedClosingDate}

                    onChange={(e) =>
                      setFormData(prev => ({
                        ...prev,
                        expectedClosingDate: e.target.value
                      }))
                    }
                    style={styles.input}

                  />
                </div>
              )
            }

            {
              generalCategoryBool === false && categoryBool === true && SLAFlag === true && (
                <div style={styles.formGroup}>
                  <label style={styles.label}>SLA-Priority</label>
                  <select
                    name="ITPriorityId"
                    value={formData.ITPriorityId}

                    onChange={(e) =>
                      setFormData(prev => ({
                        ...prev,
                        ITPriorityId: e.target.value
                      }))
                    }
                    disabled
                    style={{ ...styles.select, backgroundColor: '#f3f4f6', cursor: 'not-allowed' }}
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
              generalCategoryBool === false && categoryBool === true && SLAFlag === true && (
                <div style={styles.formGroup}>
                  <label style={styles.label}>SLA-Closing Date </label>
                  <input
                    type="date"
                    name="ITClosingDate"
                    value={formData.ITClosingDate}

                    onChange={(e) =>
                      setFormData(prev => ({
                        ...prev,
                        ITClosingDate: e.target.value
                      }))
                    }
                    disabled
                    style={{ ...styles.input, backgroundColor: '#f3f4f6', cursor: 'not-allowed' }}

                  />
                </div>

              )
            }

            {
              generalCategoryBool === false && categoryBool === true && SLAFlag === true && (
                <div style={styles.formGroup}>
                  <label style={styles.label}>IT Resource</label>
                  <select
                    name="ITResourceId"
                    value={formData.ITResourceId}

                    onChange={(e) =>
                      setFormData(prev => ({
                        ...prev,
                        ITResourceId: e.target.value
                      }))
                    }

                    style={styles.select}

                  >
                    <option value="">Select IT Resource</option>
                    {filteredITResources.map(emp => (
                      <option key={emp.id} value={emp.id}>
                        {emp.employeeName}({emp.employeeCode})
                      </option>
                    ))}
                  </select>
                </div>
              )
            }


            {
              generalCategoryBool === true && (
                <div style={styles.formGroup}>
                  <label style={styles.label}>Requirement <span style={styles.mandat}>*</span> </label>


                  <textarea
                    name="generalRequirement"
                    value={formData.generalRequirement}
                    onChange={(e) =>
                      setFormData(prev => ({
                        ...prev,
                        generalRequirement: e.target.value
                      }))
                    }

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

            onClick={() => navigate('/ithelpdesk')}
            style={styles.cancelButton}
          >
            Cancel
          </button>
          <button
            type="submit"
            style={styles.submitButton}
            disabled={loading}
          >
            {loading ? 'Saving...' : (isEditing ? 'Update' : 'Submit')}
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