import { useState, useEffect, useCallback } from "react";
import { showAlert } from "../utils/swalService";
const initialFormData = {
    "assetId": "",
    "assetType": "",
    "serialNumber": "",
    "currentEmployeeCode": '',
    "currentEmployeeName": "",
    "transferDate": "",
    "sourceDepartment": "",
    "sourceLocation": "",
    "targetDepartment": "",
    "targetLocation": "",
    "newEmployeeCode": '',
    "newEmployeeName": "",
    "conditionReport": ""

};

const API_URL = "http://localhost:5000/assettransfer";


export default function AssertTransferDetailPage() {

    const [assettransfers, setAssettransfer] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState(initialFormData);

    const normalizeAssetList = (payload) => {
        if (Array.isArray(payload)) return payload;
        if (payload && Array.isArray(payload.data)) return payload.data;
        return [];
    };



    // 1. Wrap your fetch function with useCallback to freeze its reference
    const fetchAssets = useCallback(async () => {
        try {
            const response = await fetch(API_URL);
            const data = await response.json();

            setTimeout(() => {
                setAssettransfer(normalizeAssetList(data));
            }, 0);
        } catch (error) {
            console.error("Error Fetching Data", error);
        }
    }, [API_URL]); // Only recalculate if API_URL changes

    // 2. Add fetchAssets to the dependency array. No more warnings!
    useEffect(() => {
        fetchAssets();
    }, [fetchAssets]);
    const formatDate = (isoString) => {
        if (!isoString) return "";
        return isoString.split("T")[0];
    };
    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };
    // const handleInputChange = (e) => {
    //     const { name, value, type, checked } = e.target;

    //     let finalValue;

    //     if (type === "checkbox") {
    //         finalValue = checked; 
    //     } else if (type === "select-one") {
       
    //         finalValue = e.target.options[e.target.selectedIndex].text;
    //     } else if (type === "number") {
    //         finalValue = value === "" ? "" : Number(value); 
    //     } else {
    //         finalValue = value; 
    //     }

    //     setFormData((prev) => ({
    //         ...prev,
    //         [name]: finalValue,
    //     }));
    // };

    const handleFormSubmit = async (e) => {
        e.preventDefault();

        // Determine if we are updating an existing entry or adding a new one
        const isEditing = editingId !== null;
        const TARGET_URL = isEditing ? `${API_URL}/${editingId}` : API_URL;
        const HTTP_METHOD = isEditing ? "PUT" : "POST";

        try {
            // Log what you're sending
            console.log("Sending request to:", TARGET_URL);
            console.log("Method:", HTTP_METHOD);
            console.log("Data:", formData);

            const response = await fetch(TARGET_URL, {
                method: HTTP_METHOD,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,

                }),
            });
            console.log("Response status:", response.status);
            const responseData = await response.text();
            console.log("Response data:", responseData);

            if (response.ok) {
                showAlert.success(isEditing ? "Asset Transfer updated successfully!" : "Asset Transfer added successfully!");

                // Close modal and reset form states back to blank setup
                setIsModalOpen(false);
                setEditingId(null);
                setFormData(initialFormData);

                // 4. This will now work perfectly with NO errors!
                fetchAssets();
            } else {
                showAlert.error("Failed to save data on server.");
            }
        } catch (error) {
            console.error("Error processing form submission:", error);
        }
    };

    const filteredAssetTrans = assettransfers.filter((asset) =>
        Object.values(asset).some((val) =>
            String(val ?? "").toLowerCase().includes(searchTerm.toLowerCase())
        )
    );

    // 1. Triggered when clicking the Edit ✏️ button
    const handleEdit = (assettrans) => {
        setEditingId(assettrans.id); // Remember the DB row ID



        // Load all existing values into the form state
        setFormData({
            assetId: assettrans.assetId || "",
            assetType: assettrans.assetType || "",
            serialNumber: assettrans.serialNumber || "",
            currentEmployeeCode: assettrans.currentEmployeeCode || "",
            currentEmployeeName: assettrans.currentEmployeeName || "",

            transferDate: formatDate(assettrans.transferDate),
            sourceDepartment: assettrans.sourceDepartment || "",
            sourceLocation: assettrans.sourceLocation || "",
            targetDepartment: assettrans.targetDepartment || "",
            targetLocation: assettrans.targetLocation || "",
            newEmployeeCode: assettrans.newEmployeeCode || "",
            newEmployeeName: assettrans.newEmployeeName || "",
            conditionReport: assettrans.conditionReport || ""




        });

        setIsModalOpen(true); // Open the modal form pop-up window
    };


    // Delete asset logic connected to Node API
    const handleDelete = async (id) => {
        // 1. Show a confirmation pop-up window
        const confirmDelete = window.confirm("Are you sure you want to delete this Asset Transfer record?");

        if (!confirmDelete) return; // Stop if the user clicks Cancel

        try {
            // 2. Send DELETE request to your Node API (e.g., http://localhost:5000/assetdetails/1)
            const response = await fetch(`${API_URL}/${id}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json"
                }
            });

            const resData = await response.json();

            if (response.ok) {
                showAlert.success("Asset Transfer deleted successfully!");

                // 3. Update screen instantly by filtering out the deleted ID
                setAssettransfer((prevAssets) => prevAssets.filter((assettran) => assettran.id !== id));
            } else {
                showAlert.error(`Failed to delete: ${resData.message || "Unknown error"}`);
            }
        } catch (error) {
            console.error("Error Deleting Data:", error);
            showAlert.error("An error occurred while deleting the asset transfer.");
        }
    };



    return (
        <div style={styles.container}>
            <div style={styles.headerRow}>
                <div>
                    <h1 style={styles.title}>Asset Transfer Details</h1>
                    <span style={styles.recordCount}>{filteredAssetTrans.length} record(s)</span>
                </div>
                <input
                    type="text"
                    placeholder="Search records..."
                    style={styles.searchBar}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            <div style={styles.card}>
                <div style={styles.actionBar}>

                    <button type="button" onClick={() => setIsModalOpen(true)} style={styles.addButton}>
                        + Add Asset Transfer
                    </button>
                </div>

                <h3 style={styles.tableTitle}>Asset Transfer List</h3>

                <div style={styles.tableContainer}>
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                {/* <th style={styles.th}><input type="checkbox" /></th>
                                <th style={styles.th}>ID</th> */}
                                <th style={styles.th}>AssetId</th>
                                <th style={styles.th}>AssetType</th>
                                <th style={styles.th}>SerialNo</th>
                                <th style={styles.th}>CurEmpCode</th>
                                <th style={styles.th}>curEmployeeName</th>
                                <th style={styles.th}>TransferDate</th>
                                <th style={styles.th}>SourceDept</th>

                                <th style={styles.th}>SourceLoc</th>
                                <th style={styles.th}>TargetDept</th>
                                <th style={styles.th}>TargetLoc</th>
                                <th style={styles.th}>NewEmpCode</th>
                                <th style={styles.th}>NewEmpName</th>
                                <th style={styles.th}>Condition</th>


                                <th style={styles.th}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredAssetTrans.map((transfer, index) => (
                                <tr key={transfer.id || transfer.AssetID || index} style={styles.tr}>
                                    {/* <td style={styles.td}><input type="checkbox" /></td>
                                    <td style={styles.td}>{transfer.id || "N/A"}</td> */}
                                    <td style={styles.td}>{transfer.assetId || "N/A"}</td>

                                    <td style={styles.td}>{transfer.assetType || "N/A"}</td>
                                    <td style={styles.td}>{transfer.serialNumber || "N/A"}</td>

                                    <td style={styles.td}>{transfer.currentEmployeeCode || "N/A"}</td>
                                    <td style={styles.td}>{transfer.currentEmployeeName || "N/A"}</td>
                                    <td style={styles.td}>{formatDate(transfer.transferDate) || "N/A"}</td>
                                    <td style={styles.td}>{transfer.sourceDepartment || "N/A"}</td>
                                    <td style={styles.td}>{transfer.sourceLocation || "N/A"}</td>
                                    <td style={styles.td}>{transfer.targetDepartment || "N/A"}</td>
                                    <td style={styles.td}>{transfer.targetLocation || "N/A"}</td>
                                    <td style={styles.td}>{transfer.newEmployeeCode || "N/A"}</td>
                                    <td style={styles.td}>{transfer.newEmployeeName || "N/A"}</td>
                                    <td style={styles.td}>{transfer.conditionReport || "N/A"}</td>



                                    <td style={styles.td}>
                                        <div style={styles.actionButtons}>
                                            {/* <button type="button" onClick={() => handleEdit(asset.id || asset.AssetID)} style={styles.iconButtonEdit}>✏️</button> */}
                                            <button onClick={() => handleEdit(transfer)} style={styles.iconButtonEdit}>✏️</button>

                                            <button type="button" onClick={() => handleDelete(transfer.id || transfer.assetId)} style={styles.iconButtonDelete}>🗑️</button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
            {isModalOpen && (
                <div style={styles.modalOverlay}>
                    <div style={styles.modalContent}>
                        <div style={styles.modalHeader}>
                            {/* <h2 style={{ margin: 0, fontSize: "20px", color: "#1e293b" }}>Add New Asset</h2> */}
                            <h2 style={{ margin: 0, fontSize: "20px", color: "#1e293b" }}>
                                {editingId ? "Edit Asset Transfer Details" : "Add New Asset Transfer"}
                            </h2>
                            <button type="button" onClick={() => setIsModalOpen(false)} style={styles.closeXButton}>&times;</button>
                        </div>

                        <form onSubmit={handleFormSubmit} style={styles.formElement}>
                            <div style={styles.formScrollGrid}>

                                <div style={styles.formGroup}>
                                    <label style={styles.label}>AssetId</label>
                                    <input type="text" name="assetId" value={formData.assetId} onChange={handleInputChange} style={styles.input} />
                                </div>

                                <div style={styles.formGroup}>
                                    <label style={styles.label}>AssetType</label>

                                    <select name="assetType" value={formData.assetType} onChange={handleInputChange} style={styles.input}>
                                        <option value="0">Select</option>
                                        <option value="12">Desktop</option>
                                        <option value="1">Laptop</option>
                                        <option value="2">Printer</option>
                                        <option value="3">Thermal Printer</option>
                                        <option value="4">Barcode Scanner</option>
                                        <option value="5">HHT Device</option>
                                        <option value="6">Projector</option>
                                        <option value="7">Kodak Doc Scanner</option>

                                        <option value="8">Biometric Device</option>
                                        <option value="9">Vedio Conference Device</option>
                                        <option value="10">CCTV</option>
                                        <option value="11">Server & Firewall</option>

                                    </select>
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>SerialNo</label>
                                    <input type="text" name="serialNumber" value={formData.serialNumber} onChange={handleInputChange} style={styles.input} />
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Transfer Date</label>
                                    <input type="date" name="transferDate" value={formData.transferDate} onChange={handleInputChange} style={styles.input} />
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Cur.Emp.Code</label>
                                    <input type="text" name="currentEmployeeCode" value={formData.currentEmployeeCode} onChange={handleInputChange} style={styles.input} />
                                </div>

                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Cur.Emp.Name</label>
                                    <input type="text" name="currentEmployeeName" value={formData.currentEmployeeName} onChange={handleInputChange} style={styles.input} />
                                </div>


                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Source Department</label>

                                    <select name="sourceDepartment" value={formData.sourceDepartment} onChange={handleInputChange} style={styles.input}>
                                        <option value="0">Select</option>

                                        <option value="1">Accounts</option>
                                        <option value="2">Administration</option>
                                        <option value="3">AWS </option>
                                        <option value="4">Business Development</option>
                                        <option value="5">CHA</option>
                                        <option value="6">Channel Management</option>
                                        <option value="7">Commercial</option>
                                        <option value="8">Customs House Agent</option>
                                        <option value="9">Freight Forwarding</option>
                                        <option value="10">FTL</option>
                                        <option value="11">Human Resources</option>
                                        <option value="12">Information Technology</option>
                                        <option value="13">3PL</option>
                                        <option value="14">Logistics Solution Design</option>
                                        <option value="15">Marketing & Business Development</option>
                                        <option value="16">Operations  </option>
                                        <option value="17">Parcel</option>
                                        <option value="18">QMS</option>
                                        <option value="19">Safety</option>
                                        <option value="20">Spares Despatch</option>
                                        <option value="21">Transport Internal Movement</option>


                                    </select>
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Source Location</label>
                                    {/* <input type="text" name="sourceLocation" value={formData.sourceLocation} onChange={handleInputChange} style={styles.input} /> */}
                                    <select name="sourceLocation" value={formData.sourceLocation} onChange={handleInputChange} style={styles.input}>
                                        <option value="0">Select</option>
                                        <option value="1">Bangalore TR</option>
                                        <option value="2">Bull Machine</option>
                                        <option value="3">Chennai </option>
                                        <option value="4">Cochin</option>
                                        <option value="5">Coimbatore-Shell Home</option>
                                        <option value="6">Chennai TR</option>
                                        <option value="7">Coimbatore</option>
                                        <option value="8">Coimbatore Office</option>
                                        <option value="9">Coimbatore TR</option>
                                        <option value="10">LMW Unit I</option>
                                        <option value="11">LMW Unit II</option>
                                        <option value="12">LMW FMC</option>
                                        <option value="13">Bangalore</option>
                                        <option value="14">LMW ATC</option>
                                        <option value="15">LMW MTD Foundary</option>
                                        <option value="16">LMW MTD  </option>
                                        <option value="17">Tuticorin</option>
                                        <option value="18">Villupuram TR</option>
                                        <option value="19">Madurai TR</option>
                                        <option value="20">Trichy TR</option>
                                        <option value="21">Salem TR</option>
                                        <option value="22">ELGI</option>
                                        <option value="23">Erode TR</option>
                                        <option value="24">Hubli TR</option>
                                        <option value="25">Hyderabad</option>
                                        <option value="26">Hyderabad TR</option>
                                        <option value="27">Pondichery TR</option>
                                        <option value="28">Pune</option>
                                        <option value="29">Steel Case</option>
                                        <option value="30">Indore</option>
                                        <option value="31">KSB Pumps(CBE)</option>
                                        <option value="32">ZF</option>
                                        <option value="33">Tiruppur TR</option>
                                        <option value="34">Vilupuram TR</option>

                                    </select>

                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>New.Emp.Code</label>
                                    <input type="text" name="newEmployeeCode" value={formData.newEmployeeCode} onChange={handleInputChange} style={styles.input} />
                                </div>

                                <div style={styles.formGroup}>
                                    <label style={styles.label}>New.Emp.Name</label>
                                    <input type="text" name="newEmployeeName" value={formData.newEmployeeName} onChange={handleInputChange} style={styles.input} />
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Target Department</label>

                                    <select name="targetDepartment" value={formData.targetDepartment} onChange={handleInputChange} style={styles.input}>
                                        <option value="0">Select</option>

                                        <option value="1">Accounts</option>
                                        <option value="2">Administration</option>
                                        <option value="3">AWS </option>
                                        <option value="4">Business Development</option>
                                        <option value="5">CHA</option>
                                        <option value="6">Channel Management</option>
                                        <option value="7">Commercial</option>

                                        <option value="8">Customs House Agent</option>
                                        <option value="9">Freight Forwarding</option>
                                        <option value="10">FTL</option>
                                        <option value="11">Human Resources</option>


                                        <option value="12">Information Technology</option>
                                        <option value="13">3PL</option>
                                        <option value="14">Logistics Solution Design</option>
                                        <option value="15">Marketing & Business Development</option>
                                        <option value="16">Operations  </option>
                                        <option value="17">Parcel</option>
                                        <option value="18">QMS</option>
                                        <option value="19">Safety</option>
                                        <option value="20">Spares Despatch</option>
                                        <option value="21">Transport Internal Movement</option>


                                    </select>

                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Target Location</label>

                                    <select name="targetLocation" value={formData.targetLocation} onChange={handleInputChange} style={styles.input}>
                                        <option value="0">Select</option>
                                        <option value="1">Bangalore TR</option>
                                        <option value="2">Bull Machine</option>
                                        <option value="3">Chennai </option>
                                        <option value="4">Cochin</option>
                                        <option value="5">Coimbatore-Shell Home</option>
                                        <option value="6">Chennai TR</option>
                                        <option value="7">Coimbatore</option>
                                        <option value="8">Coimbatore Office</option>
                                        <option value="9">Coimbatore TR</option>
                                        <option value="10">LMW Unit I</option>
                                        <option value="11">LMW Unit II</option>
                                        <option value="12">LMW FMC</option>
                                        <option value="13">Bangalore</option>
                                        <option value="14">LMW ATC</option>
                                        <option value="15">LMW MTD Foundary</option>
                                        <option value="16">LMW MTD  </option>
                                        <option value="17">Tuticorin</option>
                                        <option value="18">Villupuram TR</option>
                                        <option value="19">Madurai TR</option>
                                        <option value="20">Trichy TR</option>
                                        <option value="21">Salem TR</option>
                                        <option value="22">ELGI</option>
                                        <option value="23">Erode TR</option>
                                        <option value="24">Hubli TR</option>
                                        <option value="25">Hyderabad</option>
                                        <option value="26">Hyderabad TR</option>
                                        <option value="27">Pondichery TR</option>
                                        <option value="28">Pune</option>
                                        <option value="29">Steel Case</option>
                                        <option value="30">Indore</option>
                                        <option value="31">KSB Pumps(CBE)</option>
                                        <option value="32">ZF</option>
                                        <option value="33">Tiruppur TR</option>
                                        <option value="34">Vilupuram TR</option>

                                    </select>
                                </div>

                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Condition Report</label>
                                    <input type="text" name="conditionReport" value={formData.conditionReport} onChange={handleInputChange} style={styles.input} />
                                </div>

                            </div>

                            <div style={styles.modalFooterActions}>
                                <button type="button" onClick={() => { setIsModalOpen(false); setEditingId(null); }} style={styles.cancelModalBtn}>Cancel</button>
                                {/* <button type="submit" style={styles.submitModalBtn}>Save Asset Details</button> */}
                                <button type="submit" style={styles.submitModalBtn}> {editingId ? "Update Asset Transfer" : "Save Asset Transfer Details"}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

        </div>
    );

}

const styles = {
    container: {
        backgroundColor: "#f4f7fe",
        padding: "30px",
        fontFamily: "'Segoe UI', Roboto, sans-serif",
        minHeight: "100vh",
    },
    headerRow: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "20px",
    },
    title: {
        fontSize: "24px",
        color: "#1e293b",
        margin: "0 0 5px 0",
        fontWeight: "bold",
    },
    recordCount: {
        fontSize: "13px",
        color: "#64748b",
    },
    searchBar: {
        padding: "10px 15px",
        borderRadius: "10px",
        border: "1px solid #e2e8f0",
        width: "250px",
        outline: "none",
        fontSize: "14px",
    },
    card: {
        backgroundColor: "#ffffff",
        borderRadius: "16px",
        padding: "24px",
        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05)",
    },
    actionBar: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "25px",
    },
    leftButtons: {
        display: "flex",
        gap: "10px",
    },
    tabButton: {
        backgroundColor: "#cbd5e1",
        color: "#475569",
        border: "none",
        padding: "8px 16px",
        borderRadius: "8px",
        cursor: "pointer",
        fontWeight: "500",
        fontSize: "13px",
    },
    addButton: {
        backgroundColor: "#1d4ed8",
        color: "#ffffff",
        border: "none",
        padding: "10px 20px",
        borderRadius: "8px",
        cursor: "pointer",
        fontWeight: "bold",
        fontSize: "14px",
    },
    tableTitle: {
        fontSize: "16px",
        color: "#1e293b",
        marginBottom: "15px",
        fontWeight: "bold",
    },
    tableContainer: {
        overflowX: "auto",
    },
    table: {
        width: "100%",
        borderCollapse: "collapse",
        textAlign: "left",
        fontSize: "14px",
    },
    th: {
        color: "#1e293b",
        fontWeight: "600",
        padding: "12px 8px",
        borderBottom: "1px solid #f1f5f9",
    },
    td: {
        padding: "16px 8px",
        color: "#334155",
        borderBottom: "1px solid #f1f5f9",
        verticalAlign: "middle",
    },
    tr: {},
    badgeRed: {
        color: "#ef4444",
        fontWeight: "500",
    },
    badgeGreen: {
        color: "#10b981",
        fontWeight: "500",
    },
    textGray: {
        color: "#94a3b8",
    },
    textBlack: {
        color: "#1e293b",
    },
    actionButtons: {
        display: "flex",
        gap: "8px",
    },
    iconButtonEdit: {
        backgroundColor: "#fff5f5",
        border: "1px solid #fee2e2",
        borderRadius: "6px",
        padding: "6px 8px",
        cursor: "pointer",
    },
    iconButtonDelete: {
        backgroundColor: "#fff5f5",
        border: "1px solid #fee2e2",
        borderRadius: "6px",
        padding: "6px 8px",
        cursor: "pointer",
    },
    modalOverlay: {
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(15, 23, 42, 0.5)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
        padding: "16px",
    },
    modalContent: {
        width: "100%",
        maxWidth: "980px",
        maxHeight: "90vh",
        backgroundColor: "#ffffff",
        borderRadius: "16px",
        boxShadow: "0 20px 40px rgba(15, 23, 42, 0.18)",
        padding: "20px",
        overflowY: "auto",
    },
    modalHeader: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "16px",
    },
    closeXButton: {
        border: "none",
        background: "transparent",
        fontSize: "28px",
        cursor: "pointer",
        color: "#475569",
        lineHeight: 1,
    },
    formElement: {
        width: "100%",
    },
    formScrollGrid: {
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        gap: "18px",
    },
    formGroup: {
        display: "flex",
        flexDirection: "column",
        gap: "8px",
    },
    formGroupCheckbox: {
        display: "flex",
        alignItems: "center",
        gap: "8px",
        minHeight: "44px",
    },
    label: {
        fontSize: "13px",
        color: "#334155",
        fontWeight: 600,
    },
    input: {
        width: "100%",
        padding: "10px 12px",
        borderRadius: "8px",
        border: "1px solid #cbd5e1",
        fontSize: "14px",
        boxSizing: "border-box",
    },
    modalFooterActions: {
        display: "flex",
        justifyContent: "flex-end",
        gap: "12px",
        marginTop: "24px",
    },
    cancelModalBtn: {
        border: "1px solid #cbd5e1",
        backgroundColor: "#ffffff",
        color: "#334155",
        padding: "10px 18px",
        borderRadius: "8px",
        cursor: "pointer",
    },
    submitModalBtn: {
        border: "none",
        backgroundColor: "#2563eb",
        color: "#ffffff",
        padding: "10px 18px",
        borderRadius: "8px",
        cursor: "pointer",
        fontWeight: 600,
    },
};