import { useState, useEffect, useCallback } from "react";
import axios from 'axios';
import API_URLS from '../config/api';
import { showAlert } from "../utils/swalService";

// console.log("Using API URL:", API_URLS.employees);

const initialFormData = {
    id: "",
    employeeName: "",
    employeeCode: "",
    email: "",
    locationId: "",
    departmentId: "",
    designationId: "",
    role: "Employee",
    username: "",
    password: "",
};

const API_URL = API_URLS.employees;

export default function EmployeeDetailPage() {
    const [employees, setEmployees] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState(initialFormData);
    const [locations, setLocations] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [designations, setDesignations] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalRecords, setTotalRecords] = useState(0);
    const itemsPerPage = 230;

    const normalizeAssetList = (payload) => {
        if (Array.isArray(payload)) return payload;
        if (payload && Array.isArray(payload.data)) return payload.data;
        return [];
    };

    const fetchMasterData = useCallback(async () => {
        try {
            setLoading(true);
            const [locationsRes, departmentsRes, designationsRes] = await Promise.all([
                axios.get(API_URLS.locations),
                axios.get(API_URLS.departments),
                axios.get(API_URLS.designations)
            ]);

            setLocations(locationsRes.data.data || []);
            setDepartments(departmentsRes.data.data || []);
            setDesignations(designationsRes.data.data || []);
            setError(null);
        } catch (err) {
            setError('Error loading dropdown data: ' + err.message);
            console.log(error)
        } finally {
            setLoading(false);
        }
    }, []);

    const fetchAssets = useCallback(async (page = 1) => {
        try {
            setLoading(true);
            const response = await fetch(`${API_URL}?page=${page}&limit=${itemsPerPage}`);
            const data = await response.json();
            setEmployees(normalizeAssetList(data));
            setCurrentPage(page);
            setTotalPages(data.pagination?.totalPages || 1);
            setTotalRecords(data.pagination?.total || 0);
        } catch (error) {
            console.error("Error Fetching Data", error);
        } finally {
            setLoading(false);
        }
    }, [itemsPerPage]);

    useEffect(() => {
        fetchAssets(currentPage);
        fetchMasterData();
    }, [fetchAssets, fetchMasterData]);

    const handlePageChange = (newPage) => {
        if (newPage >= 1 && newPage <= totalPages) {
            fetchAssets(newPage);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleDropdownChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();

        const isEditing = editingId !== null;
        const TARGET_URL = isEditing ? `${API_URL}/${editingId}` : API_URL;
        const HTTP_METHOD = isEditing ? "PUT" : "POST";

        try {
            const response = await fetch(TARGET_URL, {
                method: HTTP_METHOD,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ ...formData }),
            });

            if (response.ok) {
                showAlert.success(isEditing ? "Employee updated successfully!" : "Employee added successfully!");
                setIsModalOpen(false);
                setEditingId(null);
                setFormData(initialFormData);
                fetchAssets(currentPage);
            } else {
                const result = await response.json();
                showAlert.error(result.message || "Failed to save employee.");
            }
        } catch (error) {
            console.error("Error processing form submission:", error);
        }
    };

    const filteredEmployees = employees.filter((asset) =>
        Object.values(asset).some((val) =>
            String(val ?? "").toLowerCase().includes(searchTerm.toLowerCase())
        )
    );

    const handleEdit = (employee) => {
        setEditingId(employee.id);
        setFormData({
            id: employee.id || "",
            employeeCode: employee.employeeCode || "",
            employeeName: employee.employeeName || "",
            email: employee.email || "",
            locationId: employee.locationId || "",
            departmentId: employee.departmentId || "",
            designationId: employee.designationId || "",
            role: employee.role || "Employee",
            username: employee.username || "",
            password: "",
        });
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        const confirmDelete = window.confirm("Are you sure you want to delete this employee record?");
        if (!confirmDelete) return;

        try {
            const response = await fetch(`${API_URL}/${id}`, {
                method: "DELETE",
                headers: { "Content-Type": "application/json" }
            });

            const resData = await response.json();

            if (response.ok) {
                showAlert.success("Employee deleted successfully!");
                fetchAssets(currentPage);
            } else {
                showAlert.error(`Failed to delete: ${resData.message || "Unknown error"}`);
            }
        } catch (error) {
            console.error("Error Deleting Data:", error);
            showAlert.error("An error occurred while deleting the employee.");
        }
    };

    const getLocationName = (locationId) => {
        const location = locations.find(l => l.id === locationId);
        return location?.locationName || 'N/A';
    };

    const getDepartmentName = (departmentId) => {
        const department = departments.find(d => d.id === departmentId);
        return department?.deptName || 'N/A';
    };

    const getDesignationName = (designationId) => {
        const designation = designations.find(d => d.id === designationId);
        return designation?.designationName || 'N/A';
    };

    return (
        <div className="data-list-page" style={styles.page}>
            {/* ========== Header ========== */}
            <header className="list-page-header" style={styles.header}>
                <div>
                    <h1 style={styles.title}>Employee Details</h1>
                    <p style={styles.subtitle}>{totalRecords} record(s)</p>
                </div>
                <div style={styles.headerActions}>
                    <input
                        className="list-search"
                        type="text"
                        placeholder="Search by Name, Code, Email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        style={styles.searchInput}
                    />
                </div>
            </header>

            {/* ========== Table Card ========== */}
            <section className="list-page-card" style={styles.tableCard}>
                <div className="list-toolbar" style={styles.toolbar}>
                    {/* Reserved for future bulk actions */}
                </div>

                <div className="list-table-header" style={styles.tableHeader}>
                    <h2 style={styles.sectionTitle}>Employee List</h2>
                    <button
                        type="button"
                        onClick={() => {
                            setEditingId(null);
                            setFormData(initialFormData);
                            setIsModalOpen(true);
                        }}
                        style={styles.addButton}
                    >
                        + Add Employee
                    </button>
                </div>

                <div className="list-table-wrapper" style={styles.tableWrapper}>
                    <table className="benchmark-table" style={styles.table}>
                        <thead>
                            <tr>
                                <th style={styles.checkCell}>
                                    <input type="checkbox" />
                                </th>
                                <th style={{ textAlign: 'left' }}>ID</th>
                                <th style={{ textAlign: 'left' }}>Employee Name</th>
                                <th style={{ textAlign: 'left' }}>Employee Code</th>
                                <th style={{ textAlign: 'left' }}>Email</th>
                                <th style={{ textAlign: 'left' }}>Location</th>
                                <th style={{ textAlign: 'left' }}>Department</th>
                                <th style={{ textAlign: 'left' }}>Designation</th>
                                <th style={{ textAlign: 'left' }}>Role</th>
                                <th style={{ textAlign: 'left' }}>Username</th>
                                <th style={{ textAlign: 'left' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredEmployees.length > 0 ? (
                                filteredEmployees.map((employee, index) => (
                                    <tr key={employee.id || employee.AssetID || index}>
                                        <td style={styles.checkCell}>
                                            <input type="checkbox" />
                                        </td>
                                        <td>{employee.id || "N/A"}</td>
                                        <td>{employee.employeeName || "N/A"}</td>
                                        <td>{employee.employeeCode || "N/A"}</td>
                                        <td>{employee.email || "N/A"}</td>
                                        <td>{getLocationName(employee.locationId)}</td>
                                        <td>{getDepartmentName(employee.departmentId)}</td>
                                        <td>{getDesignationName(employee.designationId)}</td>
                                        <td>{employee.role || "Employee"}</td>
                                        <td>{employee.username || "N/A"}</td>
                                        <td style={styles.actions}>
                                            <button
                                                onClick={() => handleEdit(employee)}
                                                style={styles.actionButton}
                                                title="Edit"
                                            >
                                                ✏️
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDelete(employee.id)}
                                                style={{ ...styles.actionButton, ...styles.deleteButton }}
                                                title="Delete"
                                            >
                                                🗑️
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="11" style={styles.emptyRow}>
                                        {loading ? "Loading employees..." : "No employees found"}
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
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={currentPage === 1 || loading}
                            style={{
                                ...styles.pageButton,
                                ...(currentPage === 1 || loading ? styles.pageButtonDisabled : {})
                            }}
                        >
                            ⬅ Previous
                        </button>
                        <span style={styles.pageInfo}>
                            Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong>
                            {' '}({totalRecords} records)
                        </span>
                        <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={currentPage === totalPages || loading}
                            style={{
                                ...styles.pageButton,
                                ...(currentPage === totalPages || loading ? styles.pageButtonDisabled : {})
                            }}
                        >
                            Next ➡
                        </button>
                    </div>
                )}
            </section>

            {/* ========== Modal ========== */}
            {isModalOpen && (
                <div style={styles.modalOverlay}>
                    <div style={styles.modalContent}>
                        <div style={styles.modalHeader}>
                            <h2 style={styles.modalTitle}>
                                {editingId ? "Edit Employee" : "Add Employee"}
                            </h2>
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                style={styles.closeXButton}
                            >
                                &times;
                            </button>
                        </div>

                        <form onSubmit={handleFormSubmit} style={styles.formElement}>
                            <div style={styles.formScrollGrid}>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Employee Code *</label>
                                    <input
                                        type="text"
                                        name="employeeCode"
                                        value={formData.employeeCode}
                                        onChange={handleInputChange}
                                        style={styles.input}
                                        required
                                    />
                                </div>

                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Employee Name *</label>
                                    <input
                                        type="text"
                                        name="employeeName"
                                        value={formData.employeeName}
                                        onChange={handleInputChange}
                                        style={styles.input}
                                        required
                                    />
                                </div>

                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Email *</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        style={styles.input}
                                        required
                                    />
                                </div>

                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Location *</label>
                                    <select
                                        name="locationId"
                                        value={formData.locationId}
                                        onChange={handleDropdownChange}
                                        style={styles.select}
                                        required
                                    >
                                        <option value="">Select Location</option>
                                        {locations.map((location) => (
                                            <option key={location.id} value={location.id}>
                                                {location.locationName}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Department *</label>
                                    <select
                                        name="departmentId"
                                        value={formData.departmentId}
                                        onChange={handleDropdownChange}
                                        style={styles.select}
                                        required
                                    >
                                        <option value="">Select Department</option>
                                        {departments.map((department) => (
                                            <option key={department.id} value={department.id}>
                                                {department.deptName}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Designation *</label>
                                    <select
                                        name="designationId"
                                        value={formData.designationId}
                                        onChange={handleDropdownChange}
                                        style={styles.select}
                                        required
                                    >
                                        <option value="">Select Designation</option>
                                        {designations.map((designation) => (
                                            <option key={designation.id} value={designation.id}>
                                                {designation.designationName}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Role *</label>
                                    <select
                                        name="role"
                                        value={formData.role}
                                        onChange={handleDropdownChange}
                                        style={styles.select}
                                        required
                                    >
                                        <option value="Employee">Employee</option>
                                        <option value="Admin">Admin</option>
                                    </select>
                                </div>

                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Username *</label>
                                    <input
                                        type="text"
                                        name="username"
                                        value={formData.username}
                                        onChange={handleInputChange}
                                        style={styles.input}
                                        maxLength={50}
                                        required
                                    />
                                </div>

                                <div style={styles.formGroup}>
                                    <label style={styles.label}>
                                        Password {editingId ? "(leave blank to keep current)" : "*"}
                                    </label>
                                    <input
                                        type="password"
                                        name="password"
                                        value={formData.password}
                                        onChange={handleInputChange}
                                        style={styles.input}
                                        autoComplete="new-password"
                                        required={!editingId}
                                    />
                                </div>
                            </div>

                            <div style={styles.modalFooterActions}>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setIsModalOpen(false);
                                        setEditingId(null);
                                        setFormData(initialFormData);
                                    }}
                                    style={styles.cancelBtn}
                                >
                                    Cancel
                                </button>
                                <button type="submit" style={styles.submitBtn}>
                                    {editingId ? "Update" : "Save"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

const styles = {
    // ============ Page & Header (matches Asset Details) ============
    page: { padding: '24px', flex: 1 },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        gap: '16px',
        alignItems: 'center',
        marginBottom: '24px',
    },
    title: { margin: 0, fontSize: '28px', color: '#0f172a' },
    subtitle: { margin: '8px 0 0', color: '#475569' },
    headerActions: { minWidth: '220px' },
    searchInput: {
        width: '100%',
        padding: '10px 14px',
        borderRadius: '10px',
        border: '1px solid #cbd5e1',
        outline: 'none',
        boxSizing: 'border-box',
    },

    // ============ Table Card ============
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
    tableHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '16px',
    },
    sectionTitle: { margin: 0, fontSize: '18px', color: '#0f172a' },
    addButton: {
        backgroundColor: '#2563eb',
        color: '#fff',
        padding: '10px 18px',
        borderRadius: '10px',
        border: 'none',
        cursor: 'pointer',
    },

    // ============ Table ============
    tableWrapper: { overflowX: 'auto', fontSize: 'smaller' },
    table: { width: '100%', borderCollapse: 'collapse', minWidth: '1100px' },
    checkCell: { width: '40px', textAlign: 'center' },
    actions: { display: 'flex', gap: '8px', alignItems: 'center' },
    actionButton: {
        width: '32px',
        height: '32px',
        padding: 0,
        borderRadius: '8px',
        borderWidth: '1px',
        borderStyle: 'solid',
        borderColor: '#dbe3f0',
        backgroundColor: '#f8fafc',
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '14px',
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

    // ============ Pagination ============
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
    pageInfo: { fontSize: '14px', color: '#475569' },

    // ============ Modal ============
    modalOverlay: {
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(15, 23, 42, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '16px',
    },
    modalContent: {
        width: '100%',
        maxWidth: '700px',
        maxHeight: '90vh',
        backgroundColor: '#ffffff',
        borderRadius: '16px',
        boxShadow: '0 20px 40px rgba(15, 23, 42, 0.18)',
        padding: '24px',
        overflowY: 'auto',
    },
    modalHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '20px',
        paddingBottom: '16px',
        borderBottom: '1px solid #e2e8f0',
    },
    modalTitle: { margin: 0, fontSize: '20px', color: '#1e293b' },
    closeXButton: {
        border: 'none',
        background: 'transparent',
        fontSize: '28px',
        cursor: 'pointer',
        color: '#475569',
        lineHeight: 1,
        padding: '4px 8px',
        borderRadius: '6px',
    },

    // ============ Form ============
    formElement: { width: '100%' },
    formScrollGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '16px',
    },
    formGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
    },
    label: {
        fontSize: '13px',
        fontWeight: 600,
        color: '#334155',
    },
    input: {
        width: '100%',
        padding: '10px 12px',
        borderRadius: '8px',
        border: '1px solid #d1d5db',
        fontSize: '14px',
        outline: 'none',
        boxSizing: 'border-box',
    },
    select: {
        width: '100%',
        padding: '10px 12px',
        borderRadius: '8px',
        border: '1px solid #d1d5db',
        fontSize: '14px',
        boxSizing: 'border-box',
        backgroundColor: '#ffffff',
        cursor: 'pointer',
        outline: 'none',
    },

    // ============ Modal Footer ============
    modalFooterActions: {
        display: 'flex',
        justifyContent: 'flex-end',
        gap: '12px',
        marginTop: '24px',
        paddingTop: '16px',
        borderTop: '1px solid #e2e8f0',
    },
    cancelBtn: {
        border: '1px solid #d1d5db',
        backgroundColor: '#ffffff',
        color: '#475569',
        padding: '10px 24px',
        borderRadius: '8px',
        cursor: 'pointer',
        fontSize: '14px',
        fontWeight: 500,
    },
    submitBtn: {
        border: 'none',
        backgroundColor: '#2563eb',
        color: '#ffffff',
        padding: '10px 24px',
        borderRadius: '8px',
        cursor: 'pointer',
        fontSize: '14px',
        fontWeight: 600,
    },
};