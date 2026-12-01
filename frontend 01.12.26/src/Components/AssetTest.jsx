import { useState, useEffect, useCallback } from "react";

const initialFormData = {
    AssetID: "",
    AssetType: "",
    SerialNumber: "",
    PONumber: "",
    Brand: "",
    Model: "",
    Warrantyperiod: "",
    Warrantystatus: true,
    AssetManufacturingDate: "",
    AssetInstallationDate: "",
    AssetInstalledBy: "",
    UnitPrice: "",
    GSTValue: "",
    TotalCost: "",
    AssetDescription: "",
    AssetAge: "",
    AssetStatus: "",
    AssetCondition: "",
    Processor: "",
    RAM: "",
    HDD: "",
    Monitor: "",
    Storage: "",
    OS: "",
    OSUpgradePlan: "",
    Status: "",
    Remarks: "",
    Employeecode: "",
};

const API_URL = "http://localhost:5000/assetdetails";

export default function AssetTestPage() {
    const [assets, setAssets] = useState([]);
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
                setAssets(normalizeAssetList(data));
            }, 0);
        } catch (error) {
            console.error("Error Fetching Data", error);
        }
    }, [API_URL]); // Only recalculate if API_URL changes

    // 2. Add fetchAssets to the dependency array. No more warnings!
    useEffect(() => {
        fetchAssets();
    }, [fetchAssets]);


    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: type === "checkbox" ? checked : value,
        }));
    };

    const handleFormSubmit = async (e) => {
        e.preventDefault();

        // Determine if we are updating an existing entry or adding a new one
        const isEditing = editingId !== null;
        const TARGET_URL = isEditing ? `${API_URL}/${editingId}` : API_URL;
        const HTTP_METHOD = isEditing ? "PUT" : "POST";

        try {
            const response = await fetch(TARGET_URL, {
                method: HTTP_METHOD,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    ...formData,
                    AssetID: Number(formData.AssetID),
                    UnitPrice: Number(formData.UnitPrice || 0),
                    GSTValue: Number(formData.GSTValue || 0),
                    TotalCost: Number(formData.TotalCost || 0),
                }),
            });

            if (response.ok) {
                alert(isEditing ? "Asset updated successfully!" : "Asset added successfully!");

                // Close modal and reset form states back to blank setup
                setIsModalOpen(false);
                setEditingId(null);
                setFormData(initialFormData);

                // 4. This will now work perfectly with NO errors!
                fetchAssets();
            } else {
                alert("Failed to save data on server.");
            }
        } catch (error) {
            console.error("Error processing form submission:", error);
        }
    };

    const filteredAssets = assets.filter((asset) =>
        Object.values(asset).some((val) =>
            String(val ?? "").toLowerCase().includes(searchTerm.toLowerCase())
        )
    );

    // const handleEdit = (id) => console.log("Edit asset:", id);
    // 1. Triggered when clicking the Edit ✏️ button
    const handleEdit = (asset) => {
        setEditingId(asset.id); // Remember the DB row ID

        // Format dates cleanly to YYYY-MM-DD so the HTML date input can read them
        const formatDate = (isoString) => {
            if (!isoString) return "";
            return isoString.split("T")[0];
        };

        // Load all existing values into the form state
        setFormData({
            AssetID: asset.AssetID || "",
            AssetType: asset.AssetType || "",
            SerialNumber: asset.SerialNumber || "",
            PONumber: asset.PONumber || "",
            Brand: asset.Brand || "",
            Model: asset.Model || "",
            Warrantyperiod: formatDate(asset.Warrantyperiod),
            Warrantystatus: asset.Warrantystatus ?? true,
            AssetManufacturingDate: formatDate(asset.AssetManufacturingDate),
            AssetInstallationDate: formatDate(asset.AssetInstallationDate),
            AssetInstalledBy: asset.AssetInstalledBy || "",
            UnitPrice: asset.UnitPrice || "",
            GSTValue: asset.GSTValue || "",
            TotalCost: asset.TotalCost || "",
            AssetDescription: asset.AssetDescription || "",
            AssetAge: asset.AssetAge || "good",
            AssetStatus: asset.AssetStatus || "true",
            AssetCondition: asset.AssetCondition || "good",
            Processor: asset.Processor || "",
            RAM: asset.RAM || "",
            HDD: asset.HDD || "",
            Monitor: asset.Monitor || "",
            Storage: asset.Storage || "",
            OS: asset.OS || "",
            OSUpgradePlan: asset.OSUpgradePlan || "yes",
            Status: asset.Status || "true",
            Remarks: asset.Remarks || "",
            Employeecode: asset.Employeecode || ""
        });

        setIsModalOpen(true); // Open the modal form pop-up window
    };



    // Delete asset logic connected to Node API
    const handleDelete = async (id) => {
        // 1. Show a confirmation pop-up window
        const confirmDelete = window.confirm("Are you sure you want to delete this asset record?");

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
                alert("Asset deleted successfully!");

                // 3. Update screen instantly by filtering out the deleted ID
                setAssets((prevAssets) => prevAssets.filter((asset) => asset.id !== id));
            } else {
                alert(`Failed to delete: ${resData.message || "Unknown error"}`);
            }
        } catch (error) {
            console.error("Error Deleting Data:", error);
            alert("An error occurred while deleting the asset.");
        }
    };


    return (
        <div style={styles.container}>
            <div style={styles.headerRow}>
                <div>
                    <h1 style={styles.title}>Asset Details</h1>
                    <span style={styles.recordCount}>{filteredAssets.length} record(s)</span>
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
                    <div style={styles.leftButtons}>
                        <button type="button" style={styles.tabButton}>Asset Transfer</button>
                        <button type="button" style={styles.tabButton}>Write Off</button>
                        <button type="button" style={styles.tabButton}>Repair Service</button>
                        <button type="button" style={styles.tabButton}>Spares</button>
                    </div>
                    <button type="button" onClick={() => setIsModalOpen(true)} style={styles.addButton}>
                        + Add Asset Detail
                    </button>
                </div>

                <h3 style={styles.tableTitle}>Asset list</h3>

                <div style={styles.tableContainer}>
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th style={styles.th}><input type="checkbox" /></th>
                                <th style={styles.th}>AssetID</th>
                                <th style={styles.th}>Username</th>
                                <th style={styles.th}>UserID</th>
                                <th style={styles.th}>Department</th>
                                <th style={styles.th}>Location</th>
                                <th style={styles.th}>Asset Type</th>
                                <th style={styles.th}>Serial Number</th>
                                <th style={styles.th}>PO Number</th>
                                <th style={styles.th}>Brand-Model</th>

                                <th style={styles.th}>Purchase Date </th>
                                <th style={styles.th}>Warranty Date</th>
                                <th style={styles.th}>Age</th>
                                <th style={styles.th}>Status</th>
                                <th style={styles.th}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredAssets.map((asset, index) => (
                                <tr key={asset.id || asset.AssetID || index} style={styles.tr}>
                                    <td style={styles.td}><input type="checkbox" /></td>
                                    <td style={{ ...styles.td, fontWeight: "bold" }}>
                                        {asset.AssetID ? `${asset.AssetID}` : "N/A"}
                                    </td>
                                    <td style={styles.td}>{asset.Username || "N/A"}</td>
                                    <td style={styles.td}>{asset.Employeecode || "N/A"}</td>
                                    <td style={styles.td}>{asset.Department || "N/A"}</td>
                                    <td style={styles.td}>{asset.Location || "N/A"}</td>

                                    <td style={styles.td}>{asset.AssetType || "N/A"}</td>
                                    <td style={styles.td}>{asset.SerialNumber || "N/A"}</td>
                                    <td style={styles.td}>{asset.PONumber || "N/A"}</td>
                                    <td style={styles.td}>{asset.Brand}-{asset.Model}</td>
                                    <td style={styles.td}>{asset.AssetManufacturingDate || "N/A"}</td>
                                    <td style={styles.td}>{asset.Warrantyperiod || "N/A"}</td>
                                    <td style={styles.td}>{asset.AssetAge || "N/A"}</td>

                                    {/* <td style={styles.td}>
                                        <span style={asset.Warrantystatus === true || asset.Warrantystatus === "true" ? styles.badgeGreen : styles.badgeRed}>
                                            {asset.Warrantystatus === true || asset.Warrantystatus === "true" ? "Expired" : "In Warranty"}
                                        </span>
                                    </td>
                                    <td style={styles.td}>
                                        {asset.AssetInstallationDate ? new Date(asset.AssetInstallationDate).toLocaleDateString() : "N/A"}
                                    </td> */}
                                    <td style={styles.td}>
                                        <span style={asset.AssetStatus === "true" || asset.AssetStatus === true ? styles.textBlack : styles.textGray}>
                                            {asset.AssetStatus === "true" || asset.AssetStatus === true ? "Active" : "Inactive"}
                                        </span>
                                    </td>
                                    <td style={styles.td}>
                                        <div style={styles.actionButtons}>
                                            {/* <button type="button" onClick={() => handleEdit(asset.id || asset.AssetID)} style={styles.iconButtonEdit}>✏️</button> */}
                                            <button onClick={() => handleEdit(asset)} style={styles.iconButtonEdit}>✏️</button>

                                            <button type="button" onClick={() => handleDelete(asset.id || asset.AssetID)} style={styles.iconButtonDelete}>🗑️</button>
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
                                {editingId ? "Edit Asset Details" : "Add New Asset"}
                            </h2>
                            <button type="button" onClick={() => setIsModalOpen(false)} style={styles.closeXButton}>&times;</button>
                        </div>

                        <form onSubmit={handleFormSubmit} style={styles.formElement}>
                            <div style={styles.formScrollGrid}>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Asset ID</label>
                                    <input type="number" name="AssetID" value={formData.AssetID} onChange={handleInputChange} style={styles.input} required />
                                </div>
                                 <div style={styles.formGroup}>
                                    <label style={styles.label}>Employeecode</label>
                                    <input type="text" name="Employeecode" value={formData.Employeecode} onChange={handleInputChange} style={styles.input} />
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Asset Type</label>
                                    {/* <input type="text" name="AssetType" value={formData.AssetType} onChange={handleInputChange} style={styles.input} required /> */}
                                    <select name="AssetType" value={formData.AssetType} onChange={handleInputChange} style={styles.input}>
                                        <option value="0">Desktop</option>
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
                                    <label style={styles.label}>Serial Number</label>
                                    <input type="text" name="SerialNumber" value={formData.SerialNumber} onChange={handleInputChange} style={styles.input} required />
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>PO Number</label>
                                    <input type="text" name="PONumber" value={formData.PONumber} onChange={handleInputChange} style={styles.input} />
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Brand</label>
                                    {/* <input type="text" name="Brand" value={formData.Brand} onChange={handleInputChange} style={styles.input} /> */}
                                    <select name="Brand" value={formData.Brand} onChange={handleInputChange} style={styles.input}>
                                        <option value="0">Dell</option>
                                        <option value="1">HP</option>
                                        <option value="2">Lenovo</option>
                                        <option value="3">Canon</option>
                                        <option value="4">Dcode</option>
                                        <option value="5">Honeywell</option>
                                        <option value="6">Epson</option>
                                        <option value="7">Kodak</option>

                                        <option value="8">ESSL</option>
                                        <option value="9">Samsung</option>
                                        <option value="10">Barco</option>
                                        <option value="11">Polycom</option>
                                        <option value="12">Other</option>

                                    </select>
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Model</label>
                                    <input type="text" name="Model" value={formData.Model} onChange={handleInputChange} style={styles.input} />
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Warrantyperiod</label>
                                    <input type="date" name="Warrantyperiod" value={formData.Warrantyperiod} onChange={handleInputChange} style={styles.input} />
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Warrantystatus</label>
                                    <input type="text" name="Warrantystatus" value={formData.Warrantystatus} onChange={handleInputChange} style={styles.input} />
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>AssetManufacturingDate</label>
                                    <input type="date" name="AssetManufacturingDate" value={formData.AssetManufacturingDate} onChange={handleInputChange} style={styles.input} />
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>AssetInstallationDate</label>
                                    <input type="date" name="AssetInstallationDate" value={formData.AssetInstallationDate} onChange={handleInputChange} style={styles.input} />
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>AssetInstalledBy</label>
                                    <input type="text" name="AssetInstalledBy" value={formData.AssetInstalledBy} onChange={handleInputChange} style={styles.input} />
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Unit Price (₹)</label>
                                    <input type="number" name="UnitPrice" value={formData.UnitPrice} onChange={handleInputChange} style={styles.input} />
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>GSTValue (₹)</label>
                                    <input type="number" name="GSTValue" value={formData.GSTValue} onChange={handleInputChange} style={styles.input} />
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Total Cost (₹)</label>
                                    <input type="number" name="TotalCost" value={formData.TotalCost} onChange={handleInputChange} style={styles.input} />
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>AssetDescription</label>
                                    <input type="text" name="AssetDescription" value={formData.AssetDescription} onChange={handleInputChange} style={styles.input} />
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>AssetAge</label>
                                    <input type="text" name="AssetAge" value={formData.AssetAge} onChange={handleInputChange} style={styles.input} />
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>AssetStatus</label>
                                    <input type="text" name="AssetStatus" value={formData.AssetStatus} onChange={handleInputChange} style={styles.input} />
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>AssetCondition</label>
                                    <input type="text" name="AssetCondition" value={formData.AssetCondition} onChange={handleInputChange} style={styles.input} />
                                </div>


                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Processor</label>
                                    <input type="text" name="Processor" value={formData.Processor} onChange={handleInputChange} style={styles.input} />
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>RAM</label>
                                    <input type="text" name="RAM" value={formData.RAM} onChange={handleInputChange} style={styles.input} />
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>HDD</label>
                                    <input type="text" name="HDD" value={formData.HDD} onChange={handleInputChange} style={styles.input} />
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Monitor</label>
                                    <input type="text" name="Monitor" value={formData.Monitor} onChange={handleInputChange} style={styles.input} />
                                </div>


                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Storage Size</label>
                                    <input type="text" name="Storage" value={formData.Storage} onChange={handleInputChange} style={styles.input} />
                                </div>

                                <div style={styles.formGroup}>
                                    <label style={styles.label}>OS</label>
                                    <input type="text" name="OS" value={formData.OS} onChange={handleInputChange} style={styles.input} />
                                </div>

                                <div style={styles.formGroup}>
                                    <label style={styles.label}>OSUpgradePlan</label>
                                    <input type="text" name="OSUpgradePlan" value={formData.OSUpgradePlan} onChange={handleInputChange} style={styles.input} />
                                </div>

                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Status</label>
                                    <input type="text" name="Status" value={formData.Status} onChange={handleInputChange} style={styles.input} />
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Remarks</label>
                                    <input type="text" name="Remarks" value={formData.Remarks} onChange={handleInputChange} style={styles.input} />
                                </div>
                               

                                {/* <div style={styles.formGroup}>
                                    <label style={styles.label}>createdAt</label>
                                    <input type="date" name="createdAt" value={formData.createdAt} onChange={handleInputChange} style={styles.input} />
                                </div>
                                  <div style={styles.formGroup}>
                                    <label style={styles.label}>updatedAt</label>
                                    <input type="date" name="updatedAt" value={formData.updatedAt} onChange={handleInputChange} style={styles.input} />
                                </div> */}





                                {/* <div style={styles.formGroup}>
                                    <label style={styles.label}>Installation Date</label>
                                    <input type="date" name="AssetInstallationDate" value={formData.AssetInstallationDate} onChange={handleInputChange} style={styles.input} />
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Warranty Due End</label>
                                    <input type="date" name="Warrantyperiod" value={formData.Warrantyperiod} onChange={handleInputChange} style={styles.input} />
                                </div>

                                <div style={styles.formGroup}>
                                    <label style={styles.label}>Asset Configuration Status</label>
                                    <select name="AssetStatus" value={formData.AssetStatus} onChange={handleInputChange} style={styles.input}>
                                        <option value="true">Active</option>
                                        <option value="false">Inactive</option>
                                    </select>
                                </div>
                                <div style={styles.formGroupCheckbox}>
                                    <input type="checkbox" name="Warrantystatus" checked={formData.Warrantystatus} onChange={handleInputChange} id="Warrantystatus" />
                                    <label htmlFor="Warrantystatus" style={{ marginLeft: "6px", fontSize: "13px", fontWeight: "600", color: "#334155" }}>In Active Warranty</label>
                                </div> */}
                            </div>

                            <div style={styles.modalFooterActions}>
                                <button type="button" onClick={() => { setIsModalOpen(false); setEditingId(null); }} style={styles.cancelModalBtn}>Cancel</button>
                                {/* <button type="submit" style={styles.submitModalBtn}>Save Asset Details</button> */}
                                <button type="submit" style={styles.submitModalBtn}> {editingId ? "Update Asset" : "Save Asset Details"}</button>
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
