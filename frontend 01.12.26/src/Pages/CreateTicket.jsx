import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import API_URLS from '../config/api';
import TicketFormFields from '../Components/helpdesk/TicketFormFields';
import './CreateTicket.css';
import { showAlert } from '../utils/swalService';




const userpriority = [
    { id: '1', name: 'High' },
    { id: '2', name: 'Medium' },
    { id: '3', name: 'Low' },
];

const getFormattedDate = (daysToAdd = 0) => {
    const date = new Date();
    date.setDate(date.getDate() + daysToAdd);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

const toDateInputValue = (value) => (value ? String(value).slice(0, 10) : '');

const defaultHardwareLeadByLocation = {
    '142': '6363', // Chennai -> Srinivasan Baskaran
    '147': '6627', // Coimbatore -> David Gunasekar Jesuraj
};

export default function CreateTicket({ onSuccess, onCancel } = {}) {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [ticketLoading, setTicketLoading] = useState(Boolean(id));
    const [ticketError, setTicketError] = useState('');
    const [userAssets, setUserAssets] = useState([]);


    const [formData, setFormData] = useState({
        ticketTypeID: '',
        ticketSubCategoryId: '',
        assetID: '',
        issueTypeId: '',
        otherIssueDescription: '',
        locationId: '',
        remark: '',
        userPriorityId: '2',
        expectedClosingDate: getFormattedDate(1),
        ITPriorityId: '',
        ITClosingDate: getFormattedDate(3),
        ITResourceId: '',
        generalRequirement: '',
        status: 'Open',
    });

    const empCODE = localStorage.getItem('employeeCode');
    const [locations, setLocations] = useState([]);

    const [ticketCategories, setTicketCategories] = useState([]);
    const [subCategoryList, setSubCategoryList] = useState([]);
    const [issueTypeList, setIssueTypeList] = useState([]);

    const [itResourceList, setITResourceList] = useState([]);
    const [allEmployeesList, setAllEmployeesList] = useState([]);

    const isEditing = !!id;
    const VEERAMANI_ID = '6480';

    const handleCancel = () => {
        if (onCancel) {
            onCancel();
            return;
        }
        navigate('/ithelpdesk');
    };

    // Fetch master data (Locations, Asset Types, User Asset, Categories)
    useEffect(() => {
        const fetchMasterData = async () => {
            try {

                const [locationsRes, employeeLocationRes, getAssetByEmployeeCodeRes, ticketCategoriesRes] =
                    await Promise.all([
                        axios.get(API_URLS.locations),
                        axios.get(API_URLS.getEmployeeByIdNew(empCODE)),
                        axios.get(API_URLS.getAssetByEmployeeId(empCODE)),
                        axios.get(API_URLS.getTicketCategories),
                    ]);

                setLocations(locationsRes.data.data || []);



                const empLocId = employeeLocationRes.data?.data?.locationId
                    ? String(employeeLocationRes.data.data.locationId)
                    : '';


                // const assetID = getAssetByEmployeeCodeRes.data?.data?.[0]?.assetID || '';
                const fetchedUserAssets = getAssetByEmployeeCodeRes.data?.data || [];
                setUserAssets(fetchedUserAssets);

                if (!isEditing) {
                    setFormData((prev) => ({ ...prev, assetID: '', locationId: prev.locationId || empLocId, }));
                }
                setTicketCategories(ticketCategoriesRes.data.data || []);
            } catch (error) {
                console.error('Error fetching master data:', error);
                showAlert.error('Failed to load dropdown data. Please check console for details.');
            }
        };

        fetchMasterData();
    }, [empCODE, isEditing]);

    // Load IT Resources + Full IT/Employee Fallback List (so Issue Type assignees like 6486 always resolve)
    useEffect(() => {
        axios
            .get(API_URLS.getITResources)
            .then((res) => setITResourceList(res.data?.data || []))
            .catch((err) => console.error('Error fetching IT resources:', err));

        if (API_URLS.getITResourceAll) {
            axios
                .get(API_URLS.getITResourceAll)
                .then((res) => setAllEmployeesList(res.data?.data || []))
                .catch(() => { });
        }
    }, []);

    // Load existing ticket when editing
    useEffect(() => {
        if (!id) return;
        let active = true;

        const fetchTicket = async () => {
            setTicketLoading(true);
            setTicketError('');
            try {
                const response = await axios.get(`${API_URLS.getpostSLAMasters}/${id}`);
                const data = response.data?.data;
                if (!data) throw new Error('Ticket was not found.');

                if (active) {
                    setFormData({
                        ticketTypeID: data.ticketTypeID ? String(data.ticketTypeID) : '',
                        ticketSubCategoryId: data.ticketSubCategoryId ? String(data.ticketSubCategoryId) : '',
                        assetID: data.assetID || '',
                        issueTypeId: data.issueTypeId ? String(data.issueTypeId) : '',
                        otherIssueDescription: data.otherIssueDescription || '',
                        locationId: data.locationId ? String(data.locationId) : '',
                        remark: data.remark || '',
                        userPriorityId: data.userPriorityId ? String(data.userPriorityId) : '',
                        expectedClosingDate: toDateInputValue(data.expectedClosingDate),
                        ITPriorityId: data.ITPriorityId ? String(data.ITPriorityId) : '',
                        ITClosingDate: toDateInputValue(data.ITClosingDate),
                        ITResourceId: data.ITResourceId ? String(data.ITResourceId) : '',
                        generalRequirement: data.generalRequirement || '',
                        status: data.status || 'Open',
                    });
                }
            } catch (requestError) {
                if (active) {
                    setTicketError(
                        requestError.response?.data?.message ||
                        requestError.message ||
                        'Unable to load ticket.'
                    );
                }
            } finally {
                if (active) setTicketLoading(false);
            }
        };

        fetchTicket();
        return () => {
            active = false;
        };
    }, [id]);
    // Fetch Sub-Categories when Category changes
    useEffect(() => {
        if (!formData.ticketTypeID) return;
        let active = true;

        const fetchSubCategories = async () => {
            try {
                const response = await axios.get(API_URLS.getTicketSubCategories, {
                    params: { ticketCategoryId: formData.ticketTypeID },
                });
                if (active) setSubCategoryList(response.data?.data || []);
            } catch (error) {
                console.error('Failed to fetch sub-categories:', error);
                if (active) setSubCategoryList([]);
            }
        };

        fetchSubCategories();
        return () => {
            active = false;
        };
    }, [formData.ticketTypeID]);

    // Fetch Issue Types when Sub-Category changes
    useEffect(() => {
        if (!formData.ticketTypeID || !formData.ticketSubCategoryId) return;
        let active = true;

        const fetchIssueTypes = async () => {
            try {
                const res = await axios.get(API_URLS.getTicketIssueTypes, {
                    params: {
                        ticketCategoryId: formData.ticketTypeID,
                        ticketSubCategoryId: formData.ticketSubCategoryId,
                    },
                });
                if (active) setIssueTypeList(res.data?.data || []);
            } catch (error) {
                console.error('Error fetching issue types:', error);
                if (active) setIssueTypeList([]);
            }
        };

        fetchIssueTypes();
        return () => {
            active = false;
        };
    }, [formData.ticketTypeID, formData.ticketSubCategoryId]);

    // 1st Dropdown: Category Change
    const handleCategoryChange = (e) => {
        const categoryId = e.target.value;
        let autoITResource = '';
        if (categoryId === '1') {
            // autoITResource = defaultHardwareLeadByLocation[String(formData.locationId)] || '6627';
            autoITResource = String(formData.locationId) === '147' ? '6627' : '6363';
        } else if (categoryId === '3') {
            autoITResource = VEERAMANI_ID;
        }

        setSubCategoryList([]);
        setIssueTypeList([]);
        setFormData((prev) => ({
            ...prev,
            ticketTypeID: categoryId,
            ticketSubCategoryId: '',
            assetID: '',
            ITResourceId: autoITResource,
            issueTypeId: '',
            userPriorityId: '',
        }));
    };

    // 2nd Dropdown: Sub-Category Change
    const handleSubCategoryChange = (e) => {
        const subId = e.target.value;
        setIssueTypeList([]);

        const selectedSub = subCategoryList.find((item) => String(item.id) === String(subId));
        const subName = String(selectedSub?.subCategoryName || '').trim().toLowerCase();

        const assignedIds = selectedSub?.ITResourceIds
            ? selectedSub.ITResourceIds.split(',').map((idStr) => idStr.trim())
            : [];

        // Match user's asset ONLY if it corresponds to the selected Sub Category (Laptop vs Desktop)
        let matchedAssetID = '';
        if (String(formData.ticketTypeID) === '1' && (subName === 'laptop' || subName === 'desktop')) {
            const matchedAsset = userAssets.find((asset) => {
                const code = String(asset.assetID || '').toLowerCase();
                const typeName = String(
                    asset.subCategoryName || asset.hardwareTypeName || asset.assetTypeName || asset.assetType || ''
                ).toLowerCase();

                if (subName === 'laptop') {
                    return typeName.includes('laptop') || code.includes('-lap-') || code.includes('lap');
                }
                if (subName === 'desktop') {
                    return typeName.includes('desktop') || code.includes('-dsk-') || code.includes('-dt-') || code.includes('desk');
                }
                return false;
            });

            matchedAssetID = matchedAsset?.assetID || '';
        }

        setFormData((prev) => {
            let updatedITResource = prev.ITResourceId;

            if (String(prev.ticketTypeID) === '2') {
                updatedITResource = assignedIds.length > 0 ? assignedIds[0] : '';
            } else if (String(prev.ticketTypeID) === '1') {
                updatedITResource =
                    assignedIds.length === 1
                        ? assignedIds[0]
                        : String(prev.locationId) === '147'
                            ? '6627'
                            : '6363';
            }

            return {
                ...prev,
                ticketSubCategoryId: subId,
                issueTypeId: '',
                userPriorityId: '',
                ITResourceId: updatedITResource,
                assetID: matchedAssetID, // Maps matching Laptop/Desktop asset, or clears ('') if none exists
            };
        });
    };



    // 3rd Dropdown: Issue Type Change (Auto-fills Priority, SLA Date & Issue-Specific IT Resource)
    const handleIssueTypeChange = (e) => {
        const issueId = e.target.value;
        const fullObject =
            issueTypeList.find((item) => String(item.id) === String(issueId)) || null;

        if (!fullObject) {
            setFormData((prev) => ({
                ...prev,
                issueTypeId: '',
                userPriorityId: '',
                ITPriorityId: '',
                ITClosingDate: '',
            }));
            return;
        }

        const calculatedClosingDate = getFormattedDate(fullObject.ITClosingDay ?? 2);
        const matchedPriorityObj = userpriority.find(
            (priority) => priority.name.toLowerCase() === fullObject.priority?.toLowerCase()
        );

        setFormData((prev) => ({
            ...prev,
            issueTypeId: String(issueId),
            userPriorityId: fullObject?.userPriorityId || prev.userPriorityId || '2',
            ITPriorityId: matchedPriorityObj?.id || '',
            ITClosingDate: calculatedClosingDate,
            ITResourceId: fullObject?.ITResourceId
                ? String(fullObject.ITResourceId)
                : prev.ITResourceId,
        }));
    };

    const handleAssetIDChange = (e) => {
        setFormData((prev) => ({ ...prev, assetID: e.target.value }));
    };

    const validateTicketForm = () => {
        const catId = String(formData.ticketTypeID || '').trim();

        if (!catId) {
            return 'Please select a Category.';
        }

        // Category 3 = General Requirement
        if (catId === '3') {
            if (!String(formData.generalRequirement || '').trim()) {
                return 'Please enter the Requirement details.';
            }
            return null;
        }

        // Categories 1 (Hardware) & 2 (Software)
        if (subCategoryList.length > 0 && !String(formData.ticketSubCategoryId || '').trim()) {
            return 'Please select a Sub Category.';
        }

        if (
            !isOtherSubCategory &&
            issueTypeList.length > 0 &&
            !String(formData.issueTypeId || '').trim()
        ) {
            return 'Please select an Issue Type.';
        }

        if (isOtherSubCategory && !String(formData.otherIssueDescription || '').trim()) {
            return 'Please enter the Others Issue-Detail.';
        }

        if (otherSelectedIssueBool && !String(formData.otherIssueDescription || '').trim()) {
            return 'Please enter the Others Issue-Detail.';
        }

        if (!String(formData.locationId || '').trim()) {
            return 'Please select a Location.';
        }

        if (!String(formData.remark || '').trim()) {
            return 'Please enter Remarks / Issue Subject.';
        }

        if (!String(formData.ITResourceId || '').trim()) {
            return 'Please select an IT Resource.';
        }

        return null;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validationError = validateTicketForm();
        if (validationError) {
            console.log("..validationError..", validationError);
            showAlert.warning(validationError, 'Missing Required Field');
            return;
        }
        setLoading(true);
        try {
            const payload = { ...formData };
            console.log("payloaddddd", payload)
            if (!isEditing) {
                const loggedInEmployeeId = localStorage.getItem('employeeID');
                payload.raisedBy = loggedInEmployeeId ? Number(loggedInEmployeeId) : null;
            }

            const response = isEditing
                ? await axios.put(`${API_URLS.getpostSLAMasters}/${id}`, payload)
                : await axios.post(API_URLS.getpostSLAMasters, payload);

            if (response.data?.success === false) {
                throw new Error(response.data.message || 'The ticket could not be saved.');
            }

            showAlert.success(isEditing ? 'Ticket updated successfully!' : 'Ticket created successfully!');
            //  window.alert(isEditing ? 'Ticket updated successfully!' : 'Ticket created successfully!');
            if (onSuccess) onSuccess();
            else navigate('/ithelpdesk');
        } catch (requestError) {
            console.error('Submit error:', requestError);

            showAlert.error(requestError.response?.data?.message || requestError.message || 'Error saving ticket.');

        } finally {
            setLoading(false);
        }
    };

    // Derived UI flags
    const selectedSubObj = subCategoryList.find(
        (item) => String(item.id) === String(formData.ticketSubCategoryId)
    );
    const isOtherSubCategory = String(selectedSubObj?.subCategoryName || '')
        .trim()
        .toLowerCase()
        .includes('other');
    const categoryId = String(formData.ticketTypeID);
    const hardwareCategoryBool = categoryId === '1';
    const generalCategoryBool = categoryId === '3';
    const categoryBool = ['1', '2', '3'].includes(categoryId);
    const lapDeskFlag = hardwareCategoryBool && ['1', '2'].includes(String(selectedSubObj?.id));
    const SLAFlag = Boolean(formData.issueTypeId);
    const selectedIssue = issueTypeList.find(
        (item) => String(item.id) === String(formData.issueTypeId)
    );
    const otherSelectedIssueBool = selectedIssue?.issueTypeName === 'Other';

    const allowedITIds = selectedSubObj?.ITResourceIds
        ? selectedSubObj.ITResourceIds.split(',').map((idStr) => idStr.trim())
        : [];

    const filteredITResources =
        allowedITIds.length > 0
            ? itResourceList.filter((emp) => allowedITIds.includes(String(emp.id)))
            : String(formData.ticketTypeID) === '1'
                ? itResourceList.filter((emp) => ['6627', '6363'].includes(String(emp.id)))
                : itResourceList;

    if (ticketLoading) {
        return (
            <p role="status" className="ct-container">
                Loading ticket...
            </p>
        );
    }

    if (ticketError) {
        return (
            <div className="ct-container">
                <p role="alert">{ticketError}</p>
                <button type="button" onClick={handleCancel} className="ct-cancel-btn">
                    Back to tickets
                </button>
            </div>
        );
    }

    return (
        <div className="ct-container">
            <h1 className="ct-title">{isEditing ? '✏️ Edit Ticket' : '➕ Add New Ticket'}</h1>

            {isEditing && (
                <div className="ct-edit-banner">
                    Editing ticket <strong>{id}</strong> - make changes and click Update.
                </div>
            )}

            <form onSubmit={handleSubmit} className="ct-form">
                <TicketFormFields
                    formData={formData}
                    setFormData={setFormData}
                    ticketCategories={ticketCategories}
                    subCategoryList={subCategoryList}
                    issueTypeList={issueTypeList}
                    locations={locations}
                    userpriority={userpriority}
                    filteredITResources={filteredITResources}
                    itResourceList={itResourceList}
                    allEmployeesList={allEmployeesList}
                    defaultHardwareLeadByLocation={defaultHardwareLeadByLocation}
                    generalCategoryBool={generalCategoryBool}
                    categoryBool={categoryBool}
                    hardwareCategoryBool={hardwareCategoryBool}
                    lapDeskFlag={lapDeskFlag}
                    SLAFlag={SLAFlag}
                    otherSelectedIssueBool={otherSelectedIssueBool}
                    otherSubCategory={isOtherSubCategory}
                    isEditing={isEditing}
                    handleCategoryChange={handleCategoryChange}
                    handleSubCategoryChange={handleSubCategoryChange}
                    handleIssueTypeChange={handleIssueTypeChange}
                    handleAssetIDChange={handleAssetIDChange}
                />

                <div className="ct-button-group">
                    <button type="button" onClick={handleCancel} className="ct-cancel-btn">
                        Cancel
                    </button>
                    <button type="submit" className="ct-submit-btn" disabled={loading}>
                        {loading ? 'Saving...' : isEditing ? 'Update' : 'Submit'}
                    </button>
                </div>
            </form>
        </div>
    );
}
