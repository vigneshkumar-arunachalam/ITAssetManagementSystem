const { AssetMaster, LocationMaster, DepartmentMaster, AssetstatusMaster, AssetconditionMaster, WarrantystatusMaster, EmployeeMaster, AssetType, VendorMaster, DesignationMaster } = require('../models');
const { Op } = require('sequelize');
const fs = require('fs');
const csv = require('csv-parser');

// ============================================
// GET ALL ASSETS (with pagination & search)
// ============================================



exports.getAllAssets = async (req, res) => {
    try {
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
        const {
            search = '',
            status,
            location,
            department,
            assetType,
            showInactive = 'false'
        } = req.query;

        const whereClause = {};

        // ✅ Default: hide scrapped/written-off assets
        if (showInactive !== 'true') {
            whereClause.isActive = true;
        }

        // Search filter
        if (search) {
            whereClause[Op.or] = [
                { assetID: { [Op.like]: `%${search}%` } },
                { brand: { [Op.like]: `%${search}%` } },
                { model: { [Op.like]: `%${search}%` } },
                { serialNumber: { [Op.like]: `%${search}%` } },
                { '$assetType.assetTypeName$': { [Op.like]: `%${search}%` } },
                { '$location.locationName$': { [Op.like]: `%${search}%` } },
                { '$department.deptName$': { [Op.like]: `%${search}%` } }
            ];
        }

        // Status filter
        if (status) {
            whereClause.assetstatusId = status;
        }

        // Location filter
        if (location) {
            whereClause.locationId = location;
        }

        // Department filter
        if (department) {
            whereClause.departmentId = department;
        }

        if (assetType) {
            whereClause.assetTypeID = assetType;
        }

        const { count, rows } = await AssetMaster.findAndCountAll({
            where: whereClause,
            include: [
                { model: LocationMaster, as: 'location' },
                { model: DepartmentMaster, as: 'department' },
                { model: AssetstatusMaster, as: 'assetStatus' },
                { model: AssetconditionMaster, as: 'assetCondition' },
                { model: WarrantystatusMaster, as: 'warrantyStatus' },
                { model: EmployeeMaster, as: 'assignedEmployee' },
                { model: AssetType, as: 'assetType' },
                { model: VendorMaster, as: 'vendor' }
            ],
            limit,
            offset: (page - 1) * limit,
            order: [['id', 'DESC']]
        });

        res.json({
            success: true,
            data: rows,
            pagination: {
                total: count,
                page,
                limit,
                totalPages: Math.ceil(count / limit)
            }
        });
    } catch (error) {
        console.error('Error in getAllAssets:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching assets',
            error: error.message
        });
    }
};
// ============================================
// GET ALL ASSETS (Unpaginated)
// ============================================
exports.getAllAssetsUnpaginated = async (req, res) => {
    try {
        const assets = await AssetMaster.findAll({
            include: [
                { model: LocationMaster, as: 'location' },
                { model: DepartmentMaster, as: 'department' },
                { model: AssetstatusMaster, as: 'assetStatus' },
                { model: AssetconditionMaster, as: 'assetCondition' },
                { model: WarrantystatusMaster, as: 'warrantyStatus' },
                { model: EmployeeMaster, as: 'assignedEmployee' },
                { model: AssetType, as: 'assetType' },
                { model: VendorMaster, as: 'vendor' }
            ],
            order: [['id', 'DESC']]
        });

        res.json({
            success: true,
            data: assets,
            total: assets.length
        });
    } catch (error) {
        console.error('Error in getAllAssetsUnpaginated:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching assets',
            error: error.message
        });
    }
};

// ============================================
// GET ASSET BY ID
// ============================================
exports.getAssetById = async (req, res) => {
    try {
        const { id } = req.params;
        const asset = await AssetMaster.findByPk(id, {
            include: [
                { model: LocationMaster, as: 'location' },
                { model: DepartmentMaster, as: 'department' },
                { model: AssetstatusMaster, as: 'assetStatus' },
                { model: AssetconditionMaster, as: 'assetCondition' },
                { model: WarrantystatusMaster, as: 'warrantyStatus' },

                {
                    model: EmployeeMaster,
                    as: 'assignedEmployee',
                    // ✅ THIS IS THE NEW PART
                    include: [
                        { model: DesignationMaster, as: 'designation' }
                    ]
                },
                { model: AssetType, as: 'assetType' },
                { model: VendorMaster, as: 'vendor' }
            ]
        });

        if (!asset) {
            return res.status(404).json({
                success: false,
                message: 'Asset not found'
            });
        }

        res.json({
            success: true,
            data: asset
        });
    } catch (error) {
        console.error('Error in getAssetById:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching asset',
            error: error.message
        });
    }
};
// ============================================
// GET ASSET BY Employee Code
// ============================================
exports.getAssetsByEmployeeCode=async(req,res)=>{

    try{
        const { employeecode } = req.params;
        const assets=await AssetMaster.findAll({
            where: { employeecode },
            include: [
                { model: LocationMaster, as: 'location' },
                { model: DepartmentMaster, as: 'department' },
                { model: AssetstatusMaster, as: 'assetStatus' },
                { model: AssetconditionMaster, as: 'assetCondition' },
                { model: WarrantystatusMaster, as: 'warrantyStatus' },
                { model: EmployeeMaster, as: 'assignedEmployee',
                    include: [
                        { model: DesignationMaster, as: 'designation' }
                    ]
                },
                { model: AssetType, as: 'assetType' },
                { model: VendorMaster, as: 'vendor' }
            ],
           
        });

        res.json({
            success: true,
            count: assets.length,
            data: assets
        });

    }catch(error){
        console.error('Error in getAssetsByEmployeeCode:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching assets by employee code',
            error: error.message
        });
    }
}



// ============================================
// GET ASSET BY ASSET ID
// ============================================
exports.getAssetByAssetId = async (req, res) => {
    try {
        const { assetId } = req.params;
        const asset = await AssetMaster.findOne({
            where: { assetID: assetId },
            include: [
                { model: LocationMaster, as: 'location' },
                { model: DepartmentMaster, as: 'department' },
                { model: AssetstatusMaster, as: 'assetStatus' },
                { model: AssetconditionMaster, as: 'assetCondition' },
                { model: WarrantystatusMaster, as: 'warrantyStatus' },
                { model: EmployeeMaster, as: 'assignedEmployee' },
                { model: AssetType, as: 'assetType' },
                { model: VendorMaster, as: 'vendor' }
            ]
        });

        if (!asset) {
            return res.status(404).json({
                success: false,
                message: 'Asset not found'
            });
        }

        res.json({
            success: true,
            data: asset
        });
    } catch (error) {
        console.error('Error in getAssetByAssetId:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching asset',
            error: error.message
        });
    }
};

// ============================================
// CREATE ASSET
// ============================================
exports.createAsset = async (req, res) => {
    try {
        const {
            assetID,
            assetTypeID,
            serialNumber,
            brand,
            model,
            PONumber,
            assetPurchaseDate,
            assetInstallationDate,
            assetInstalledBy,
            assetstatusId,
            assetconditionId,
            employeecode,
            locationId,
            departmentId,
            warrantystartdate,
            warrantyenddate,
            warrantystatusid,
            unitprice,
            GSTvalue,
            totalcost,
            assetDescription,
            assetage,
            remarks,
            processor,
            RAM,
            HDD,
            Monitor,
            storage,
            OS, vendorId,
            usageType,
            usageTypeDescription,
            isActive
        } = req.body;

        // Validate required fields
        if (!assetID) {
            return res.status(400).json({
                success: false,
                message: 'Asset ID is required'
            });
        }

        if (!assetTypeID) {
            return res.status(400).json({
                success: false,
                message: 'Asset Type is required'
            });
        }

        if (!locationId || !departmentId || !assetconditionId || !warrantystatusid) {
            return res.status(400).json({
                success: false,
                message: 'Location, Department,  Condition, and Warranty Status are required'
            });
        }

        // Check if asset ID already exists
        const existingAsset = await AssetMaster.findOne({ where: { assetID } });
        if (existingAsset) {
            return res.status(400).json({
                success: false,
                message: `Asset ID '${assetID}' already exists`
            });
        }

        // Check if serial number exists (if provided)
        if (serialNumber) {
            const existingSerial = await AssetMaster.findOne({ where: { serialNumber } });
            if (existingSerial) {
                return res.status(400).json({
                    success: false,
                    message: `Serial number '${serialNumber}' already exists`
                });
            }
        }

        // ✅ Verify Asset Type exists
        const assetType = await AssetType.findByPk(assetTypeID);
        if (!assetType) {
            return res.status(400).json({
                success: false,
                message: `Asset Type with ID ${assetTypeID} not found`
            });
        }

        // Verify Location exists
        const location = await LocationMaster.findByPk(locationId);
        if (!location) {
            return res.status(400).json({
                success: false,
                message: `Location with ID ${locationId} not found`
            });
        }

        // Verify Department exists
        const department = await DepartmentMaster.findByPk(departmentId);
        if (!department) {
            return res.status(400).json({
                success: false,
                message: `Department with ID ${departmentId} not found`
            });
        }

        // Verify Asset Status exists
        // ✅ Always default to "Stock" (13) on create — status changes only via workflows
        const DEFAULT_STATUS_ID = 18;  // Stock
        const status = await AssetstatusMaster.findByPk(DEFAULT_STATUS_ID);
        if (!status) {
            return res.status(400).json({
                success: false,
                message: `Default Asset Status (InUse) not found in master`
            });
        }

        // Verify Asset Condition exists
        const condition = await AssetconditionMaster.findByPk(assetconditionId);
        if (!condition) {
            return res.status(400).json({
                success: false,
                message: `Asset Condition with ID ${assetconditionId} not found`
            });
        }

        // Verify Warranty Status exists
        const warranty = await WarrantystatusMaster.findByPk(warrantystatusid);
        if (!warranty) {
            return res.status(400).json({
                success: false,
                message: `Warranty Status with ID ${warrantystatusid} not found`
            });
        }

        // Check if employee exists (if provided)
        if (employeecode) {
            const employee = await EmployeeMaster.findOne({ where: { employeeCode: employeecode } });
            if (!employee) {
                return res.status(400).json({
                    success: false,
                    message: `Employee with code '${employeecode}' not found`
                });
            }
        }

        // Create asset
        const asset = await AssetMaster.create({
            assetID,
            assetTypeID: assetTypeID,
            serialNumber: serialNumber || null,
            brand: brand || null,
            model: model || null,
            PONumber: PONumber || null,
            assetPurchaseDate: assetPurchaseDate || null,
            assetInstallationDate: assetInstallationDate || null,
            assetInstalledBy: assetInstalledBy || null,
            assetstatusId: DEFAULT_STATUS_ID,
            assetconditionId,
            employeecode: employeecode || null,
            locationId,
            departmentId,
            warrantystartdate: warrantystartdate || null,
            warrantyenddate: warrantyenddate || null,
            warrantystatusid,
            unitprice: unitprice || 0,
            GSTvalue: GSTvalue || 0,
            totalcost: totalcost || 0,
            assetDescription: assetDescription || null,
            assetage: assetage || 0,
            remarks: remarks || null,
            processor: processor || null,
            RAM: RAM || null,
            HDD: HDD || null,
            Monitor: Monitor || 0,
            storage: storage || null,
            OS: OS || null,
            vendorId: vendorId || null,
            usageType: usageType || null,
            usageTypeDescription: usageTypeDescription || null,
            isActive: isActive !== undefined ? isActive : true
        });

        // Fetch created asset with relationships
        const createdAsset = await AssetMaster.findByPk(asset.id, {
            include: [
                { model: LocationMaster, as: 'location' },
                { model: DepartmentMaster, as: 'department' },
                { model: AssetstatusMaster, as: 'assetStatus' },
                { model: AssetconditionMaster, as: 'assetCondition' },
                { model: WarrantystatusMaster, as: 'warrantyStatus' },
                { model: EmployeeMaster, as: 'assignedEmployee' },
                { model: AssetType, as: 'assetType' },
                { model: VendorMaster, as: 'vendor' }
            ]
        });

        res.status(201).json({
            success: true,
            message: 'Asset created successfully',
            data: createdAsset
        });
    } catch (error) {
        console.error('Error in createAsset:', error);
        res.status(500).json({
            success: false,
            message: 'Error creating asset',
            error: error.message
        });
    }
};

// ============================================
// UPDATE ASSET
// ============================================
exports.updateAsset = async (req, res) => {
    try {
        const { id } = req.params;
        console.log('🔍 Updating asset ID:', id);

        const asset = await AssetMaster.findByPk(id);
        if (!asset) {
            return res.status(404).json({
                success: false,
                message: 'Asset not found'
            });
        }

        console.log('📝 Current asset:', asset.toJSON());

        const {
            assetID,
            assetTypeID,
            serialNumber,
            brand,
            model,
            PONumber,
            assetPurchaseDate,
            assetInstallationDate,
            assetInstalledBy,
            assetstatusId,
            assetconditionId,
            employeecode,
            locationId,
            departmentId,
            warrantystartdate,
            warrantyenddate,
            warrantystatusid,
            unitprice,
            GSTvalue,
            totalcost,
            assetDescription,
            assetage,
            remarks,
            processor,
            RAM,
            HDD,
            Monitor,
            storage,
            OS, vendorId,
            usageType,
            usageTypeDescription,
            isActive
        } = req.body;

        console.log('📝 Update data received:', req.body);

        // Build update object
        const updateData = {};

        // Only add fields if they exist in the request
        if (assetID !== undefined) updateData.assetID = assetID;
        if (assetTypeID !== undefined) updateData.assetTypeID = assetTypeID;
        if (serialNumber !== undefined) updateData.serialNumber = serialNumber;
        if (brand !== undefined) updateData.brand = brand;
        if (model !== undefined) updateData.model = model;
        if (PONumber !== undefined) updateData.PONumber = PONumber;
        if (assetPurchaseDate !== undefined) updateData.assetPurchaseDate = assetPurchaseDate;
        if (assetInstallationDate !== undefined) updateData.assetInstallationDate = assetInstallationDate;
        if (assetInstalledBy !== undefined) updateData.assetInstalledBy = assetInstalledBy;
        if (assetstatusId !== undefined) updateData.assetstatusId = assetstatusId;
        if (assetconditionId !== undefined) updateData.assetconditionId = assetconditionId;
        if (employeecode !== undefined) updateData.employeecode = employeecode;
        if (locationId !== undefined) updateData.locationId = locationId;
        if (departmentId !== undefined) updateData.departmentId = departmentId;
        if (warrantystartdate !== undefined) updateData.warrantystartdate = warrantystartdate;
        if (warrantyenddate !== undefined) updateData.warrantyenddate = warrantyenddate;
        if (warrantystatusid !== undefined) updateData.warrantystatusid = warrantystatusid;
        if (unitprice !== undefined) updateData.unitprice = unitprice;
        if (GSTvalue !== undefined) updateData.GSTvalue = GSTvalue;
        if (totalcost !== undefined) updateData.totalcost = totalcost;
        if (assetDescription !== undefined) updateData.assetDescription = assetDescription;
        if (assetage !== undefined) updateData.assetage = assetage;
        if (remarks !== undefined) updateData.remarks = remarks;
        if (processor !== undefined) updateData.processor = processor;
        if (RAM !== undefined) updateData.RAM = RAM;
        if (HDD !== undefined) updateData.HDD = HDD;
        if (Monitor !== undefined) updateData.Monitor = Monitor;
        if (storage !== undefined) updateData.storage = storage;
        if (OS !== undefined) updateData.OS = OS;
        if (vendorId !== undefined) updateData.vendorId = vendorId;   // ✅ NEW
        if (usageType !== undefined) updateData.usageType = usageType;
        if (usageTypeDescription !== undefined) updateData.usageTypeDescription = usageTypeDescription;
        if (isActive !== undefined) updateData.isActive = isActive;

        console.log('📝 Final update data:', updateData);

        // Verify foreign keys exist
        if (assetTypeID) {
            const assetType = await AssetType.findByPk(assetTypeID);
            console.log('🔍 Checking AssetType:', assetTypeID, 'Found:', !!assetType);
            if (!assetType) {
                return res.status(400).json({
                    success: false,
                    message: `Asset Type with ID ${assetTypeID} not found`
                });
            }
        }

        if (locationId) {
            const location = await LocationMaster.findByPk(locationId);
            if (!location) {
                return res.status(400).json({
                    success: false,
                    message: `Location with ID ${locationId} not found`
                });
            }
        }

        if (departmentId) {
            const department = await DepartmentMaster.findByPk(departmentId);
            if (!department) {
                return res.status(400).json({
                    success: false,
                    message: `Department with ID ${departmentId} not found`
                });
            }
        }

        if (assetstatusId) {
            // ✅ Always default to "InUse" (18) on create — status changes only via workflows
            const DEFAULT_STATUS_ID = 18;  // InUse
            const status = await AssetstatusMaster.findByPk(DEFAULT_STATUS_ID);
            if (!status) {
                return res.status(400).json({
                    success: false,
                    message: `Default Asset Status (InUse) not found in master`
                });
            }
        }

        if (assetconditionId) {
            const condition = await AssetconditionMaster.findByPk(assetconditionId);
            if (!condition) {
                return res.status(400).json({
                    success: false,
                    message: `Asset Condition with ID ${assetconditionId} not found`
                });
            }
        }

        if (warrantystatusid) {
            const warranty = await WarrantystatusMaster.findByPk(warrantystatusid);
            if (!warranty) {
                return res.status(400).json({
                    success: false,
                    message: `Warranty Status with ID ${warrantystatusid} not found`
                });
            }
        }

        if (employeecode) {
            const employee = await EmployeeMaster.findOne({ where: { employeeCode: employeecode } });
            if (!employee) {
                return res.status(400).json({
                    success: false,
                    message: `Employee with code '${employeecode}' not found`
                });
            }
        }

        // Update asset
        await asset.update(updateData);

        // Fetch updated asset with relationships
        const updatedAsset = await AssetMaster.findByPk(id, {
            include: [
                { model: LocationMaster, as: 'location' },
                { model: DepartmentMaster, as: 'department' },
                { model: AssetstatusMaster, as: 'assetStatus' },
                { model: AssetconditionMaster, as: 'assetCondition' },
                { model: WarrantystatusMaster, as: 'warrantyStatus' },
                { model: EmployeeMaster, as: 'assignedEmployee' },
                { model: AssetType, as: 'assetType' },
                { model: VendorMaster, as: 'vendor' }
            ]
        });

        res.json({
            success: true,
            message: 'Asset updated successfully',
            data: updatedAsset
        });
    } catch (error) {
        console.error('❌ Error in updateAsset:', error);
        console.error('❌ Error stack:', error.stack);
        res.status(500).json({
            success: false,
            message: 'Error updating asset',
            error: error.message,
            stack: error.stack
        });
    }
};

// ============================================
// DELETE ASSET
// ============================================
exports.deleteAsset = async (req, res) => {
    try {
        const { id } = req.params;
        const asset = await AssetMaster.findByPk(id);

        if (!asset) {
            return res.status(404).json({
                success: false,
                message: 'Asset not found'
            });
        }

        await asset.destroy();

        res.json({
            success: true,
            message: 'Asset deleted successfully',
            data: {
                id: asset.id,
                assetID: asset.assetID,
                brand: asset.brand,
                model: asset.model
            }
        });
    } catch (error) {
        console.error('Error in deleteAsset:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting asset',
            error: error.message
        });
    }
};

// ============================================
// BULK DELETE ASSETS
// ============================================
exports.bulkDeleteAssets = async (req, res) => {
    try {
        const { ids } = req.body;

        if (!ids || !Array.isArray(ids) || ids.length === 0) {
            return res.status(400).json({
                success: false,
                message: 'Please provide an array of asset IDs to delete'
            });
        }

        const deleted = await AssetMaster.destroy({
            where: {
                id: ids
            }
        });

        res.json({
            success: true,
            message: `${deleted} assets deleted successfully`,
            data: { deletedCount: deleted }
        });
    } catch (error) {
        console.error('Error in bulkDeleteAssets:', error);
        res.status(500).json({
            success: false,
            message: 'Error deleting assets',
            error: error.message
        });
    }
};

// ============================================
// GET ASSETS BY LOCATION
// ============================================
exports.getAssetsByLocation = async (req, res) => {
    try {
        const { locationId } = req.params;

        const assets = await AssetMaster.findAll({
            where: { locationId },
            include: [
                { model: LocationMaster, as: 'location' },
                { model: DepartmentMaster, as: 'department' },
                { model: AssetstatusMaster, as: 'assetStatus' },
                { model: AssetconditionMaster, as: 'assetCondition' },
                { model: WarrantystatusMaster, as: 'warrantyStatus' },
                { model: EmployeeMaster, as: 'assignedEmployee' },
                { model: AssetType, as: 'assetType' },
                { model: VendorMaster, as: 'vendor' }
            ],
            order: [['assetID', 'ASC']]
        });

        res.json({
            success: true,
            count: assets.length,
            data: assets
        });
    } catch (error) {
        console.error('Error in getAssetsByLocation:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching assets by location',
            error: error.message
        });
    }
};

// ============================================
// GET ASSETS BY DEPARTMENT
// ============================================
exports.getAssetsByDepartment = async (req, res) => {
    try {
        const { departmentId } = req.params;

        const assets = await AssetMaster.findAll({
            where: { departmentId },
            include: [
                { model: LocationMaster, as: 'location' },
                { model: DepartmentMaster, as: 'department' },
                { model: AssetstatusMaster, as: 'assetStatus' },
                { model: AssetconditionMaster, as: 'assetCondition' },
                { model: WarrantystatusMaster, as: 'warrantyStatus' },
                { model: EmployeeMaster, as: 'assignedEmployee' },
                { model: AssetType, as: 'assetType' },
                { model: VendorMaster, as: 'vendor' }
            ],
            order: [['assetID', 'ASC']]
        });

        res.json({
            success: true,
            count: assets.length,
            data: assets
        });
    } catch (error) {
        console.error('Error in getAssetsByDepartment:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching assets by department',
            error: error.message
        });
    }
};

// ============================================
// GET ASSETS BY STATUS
// ============================================
exports.getAssetsByStatus = async (req, res) => {
    try {
        const { statusId } = req.params;

        const assets = await AssetMaster.findAll({
            where: { assetstatusId: statusId },
            include: [
                { model: LocationMaster, as: 'location' },
                { model: DepartmentMaster, as: 'department' },
                { model: AssetstatusMaster, as: 'assetStatus' },
                { model: AssetconditionMaster, as: 'assetCondition' },
                { model: WarrantystatusMaster, as: 'warrantyStatus' },
                { model: EmployeeMaster, as: 'assignedEmployee' },
                { model: AssetType, as: 'assetType' },
                { model: VendorMaster, as: 'vendor' }
            ],
            order: [['assetID', 'ASC']]
        });

        res.json({
            success: true,
            count: assets.length,
            data: assets
        });
    } catch (error) {
        console.error('Error in getAssetsByStatus:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching assets by status',
            error: error.message
        });
    }
};

// ============================================
// GET ASSETS BY CONDITION
// ============================================
exports.getAssetsByCondition = async (req, res) => {
    try {
        const { conditionId } = req.params;

        const assets = await AssetMaster.findAll({
            where: { assetconditionId: conditionId },
            include: [
                { model: LocationMaster, as: 'location' },
                { model: DepartmentMaster, as: 'department' },
                { model: AssetstatusMaster, as: 'assetStatus' },
                { model: AssetconditionMaster, as: 'assetCondition' },
                { model: WarrantystatusMaster, as: 'warrantyStatus' },
                { model: EmployeeMaster, as: 'assignedEmployee' },
                { model: AssetType, as: 'assetType' },
                { model: VendorMaster, as: 'vendor' }
            ],
            order: [['assetID', 'ASC']]
        });

        res.json({
            success: true,
            count: assets.length,
            data: assets
        });
    } catch (error) {
        console.error('Error in getAssetsByCondition:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching assets by condition',
            error: error.message
        });
    }
};

// ============================================
// ASSIGN ASSET TO EMPLOYEE
// ============================================
exports.assignAsset = async (req, res) => {
    try {
        const { id } = req.params;
        const { employeecode } = req.body;   // ✅ Removed assignedDate — no such column

        const asset = await AssetMaster.findByPk(id);
        if (!asset) {
            return res.status(404).json({
                success: false,
                message: 'Asset not found'
            });
        }

        if (!employeecode) {
            return res.status(400).json({
                success: false,
                message: 'Employee code is required'
            });
        }

        const employee = await EmployeeMaster.findOne({ where: { employeeCode: employeecode } });
        if (!employee) {
            return res.status(400).json({
                success: false,
                message: `Employee with code '${employeecode}' not found`
            });
        }

        // ✅ Correct update for ASSIGN — use employee's own location/department
        await asset.update({
            employeecode: employeecode,
            locationId: employee.locationId || asset.locationId,
            departmentId: employee.departmentId || asset.departmentId,
            assetstatusId: 18 // ✅ ADD THIS (InUse)

        });

        const updatedAsset = await AssetMaster.findByPk(id, {
            include: [
                { model: LocationMaster, as: 'location' },
                { model: DepartmentMaster, as: 'department' },
                { model: AssetstatusMaster, as: 'assetStatus' },
                { model: AssetconditionMaster, as: 'assetCondition' },
                { model: WarrantystatusMaster, as: 'warrantyStatus' },
                { model: EmployeeMaster, as: 'assignedEmployee' },
                { model: AssetType, as: 'assetType' },
                { model: VendorMaster, as: 'vendor' }
            ]
        });

        res.json({
            success: true,
            message: `Asset assigned to ${employee.employeeName} successfully`,
            data: updatedAsset
        });
    } catch (error) {
        console.error('Error in assignAsset:', error);
        res.status(500).json({
            success: false,
            message: 'Error assigning asset',
            error: error.message
        });
    }
};

// ============================================
// UNASSIGN ASSET
// ============================================


exports.unassignAsset = async (req, res) => {
    try {
        const { id } = req.params;

        const asset = await AssetMaster.findByPk(id);
        if (!asset) {
            return res.status(404).json({
                success: false,
                message: 'Asset not found'
            });
        }

        // ✅ Only clear the employee assignment
        await asset.update({
            employeecode: null,
            assetstatusId: 17 // ✅ Idle (since no one is using it anymore)
        });

        const updatedAsset = await AssetMaster.findByPk(id, {
            include: [
                { model: LocationMaster, as: 'location' },
                { model: DepartmentMaster, as: 'department' },
                { model: AssetstatusMaster, as: 'assetStatus' },
                { model: AssetconditionMaster, as: 'assetCondition' },
                { model: WarrantystatusMaster, as: 'warrantyStatus' },
                { model: EmployeeMaster, as: 'assignedEmployee' },
                { model: AssetType, as: 'assetType' },
                { model: VendorMaster, as: 'vendor' }
            ]
        });

        res.json({
            success: true,
            message: 'Asset unassigned successfully',
            data: updatedAsset
        });
    } catch (error) {
        console.error('Error in unassignAsset:', error);
        res.status(500).json({
            success: false,
            message: 'Error unassigning asset',
            error: error.message
        });
    }
};


// ============================================
// Get next running number for asset ID
// ============================================

exports.getNextAssetNumber = async (req, res) => {
    try {
        const { prefix } = req.query; 

        if (!prefix) {
            return res.status(400).json({ success: false, message: 'Prefix is required' });
        }

        const { Op } = require('sequelize');
        const assets = await AssetMaster.findAll({
            where: { assetID: { [Op.like]: `${prefix}%` } },
            attributes: ['assetID']
        });

        let maxNumber = 0;

        if (assets.length > 0) {
            const escapedPrefix = prefix.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const pattern = new RegExp(`^${escapedPrefix}(\\d+)$`);

            for (const asset of assets) {
                const match = asset.assetID.match(pattern);
                if (match) {
                    const num = parseInt(match[1], 10);
                    if (!isNaN(num) && num > maxNumber) {
                        maxNumber = num;
                    }
                }
            }
        } else {
            // ⚠️ TRICK: If no new-format assets exist yet, start at 9 
            // so the next one becomes 010. Change this to match your highest existing laptop count.
            // (From your screenshot, your highest laptop is 009)
            maxNumber = 9; 
        }

        const nextNumber = maxNumber + 1;
        const paddedNumber = String(nextNumber).padStart(3, '0');

        res.json({
            success: true,
            data: {
                prefix,
                nextNumber: paddedNumber,
                fullAssetID: `${prefix}${paddedNumber}`
            }
        });
    } catch (error) {
        console.error('Error in getNextAssetNumber:', error);
        res.status(500).json({ success: false, message: 'Error generating asset number', error: error.message });
    }
};


// ============================================
// Asset Master Bulk Upload in CSV 
// ============================================



exports.bulkUploadAssets = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ success: false, message: 'No file uploaded' });
        }

        const results = [];
        const filePath = req.file.path;

        fs.createReadStream(filePath)
            .pipe(csv())
            .on('error', (error) => {
                console.error('❌ CSV Parsing Error:', error);
                if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
                return res.status(500).json({ success: false, message: 'Invalid CSV format' });
            })
            .on('data', (data) => results.push(data))
            .on('end', async () => {
                try {
                    let successCount = 0;
                    let failCount = 0;
                    let errors = [];

                    // ✅ 1. Fetch all asset types to build the map dynamically
                    const allAssetTypes = await AssetType.findAll();
                    const typeMap = {};
                    
                    allAssetTypes.forEach(type => {
                        typeMap[type.id] = type.assetTypeShortName;
                    });

                    for (const row of results) {
                        try {
                            // ✅ 2. Auto-generate Asset ID if missing
                            if (!row.assetID || row.assetID.trim() === '') {
                                const typeId = parseInt(row.assetTypeID || row.assetTypeId); 
                                const typeShort = typeMap[typeId] || 'TYP'; 
                                const prefix = `CACPL-${typeShort}-`;

                                // Find the highest ID in the DB for this prefix
                                const latestAsset = await AssetMaster.findOne({
                                    where: { assetID: { [Op.like]: `${prefix}%` } },
                                    order: [['assetID', 'DESC']]
                                });

                                let nextNumber = 1;

                                if (latestAsset) {
                                    const parts = latestAsset.assetID.split('-');
                                    const lastPart = parts[parts.length - 1];
                                    const num = parseInt(lastPart, 10);
                                    if (!isNaN(num)) nextNumber = num + 1;
                                } else {
                                    // Start at 1 to avoid overlapping with your existing 001-009 data
                                    nextNumber = 1; 
                                }

                                const paddedNumber = String(nextNumber).padStart(3, '0');
                                row.assetID = `${prefix}${paddedNumber}`;
                            }

                            // Check if asset already exists
                            const existing = await AssetMaster.findOne({ where: { assetID: row.assetID.trim() } });
                            if (existing) {
                                failCount++;
                                errors.push(`Asset ID ${row.assetID} already exists (Skipped)`);
                                continue;
                            }

                            // Helper functions
                            const cleanStr = (val) => (val && val.trim() !== '' ? val.trim() : null);
                            const cleanDate = (val) => {
                                if (!val || val.trim() === '') return null;
                                const cleanStr = val.split(' ')[0].trim();
                                if (/^\d{2}-\d{2}-\d{4}$/.test(cleanStr)) {
                                    const [dd, mm, yyyy] = cleanStr.split('-');
                                    return `${yyyy}-${mm}-${dd}`;
                                }
                                return cleanStr;
                            };

                            // ✅ 3. Create the asset (using assetTypeId to match your model)
                            await AssetMaster.create({
                                assetID: row.assetID.trim(),
                                assetTypeId: parseInt(row.assetTypeID || row.assetTypeId) || null,
                                serialNumber: cleanStr(row.serialNumber),
                                brand: cleanStr(row.brand),
                                model: cleanStr(row.model),
                                PONumber: cleanStr(row.PONumber),
                                assetPurchaseDate: cleanDate(row.assetPurchaseDate),
                                assetInstallationDate: cleanDate(row.assetInstallationDate),
                                assetInstalledBy: cleanStr(row.assetInstalledBy),
                                assetstatusId: parseInt(row.assetstatusId) || 18,
                                assetconditionId: parseInt(row.assetconditionId) || null,
                                employeecode: cleanStr(row.employeecode),
                                locationId: parseInt(row.locationId) || null,
                                departmentId: parseInt(row.departmentId) || null,
                                warrantystartdate: cleanDate(row.warrantystartdate),
                                warrantyenddate: cleanDate(row.warrantyenddate),
                                warrantystatusid: parseInt(row.warrantystatusid) || null,
                                unitprice: parseFloat(row.unitprice) || 0,
                                GSTvalue: parseFloat(row.GSTvalue) || 0,
                                totalcost: parseFloat(row.totalcost) || 0,
                                assetDescription: cleanStr(row.assetDescription),
                                assetage: parseFloat(row.assetage) || 0,
                                remarks: cleanStr(row.remarks),
                                processor: cleanStr(row.processor),
                                RAM: cleanStr(row.RAM),
                                HDD: cleanStr(row.HDD),
                                Monitor: parseFloat(row.Monitor) || 0,
                                storage: cleanStr(row.storage),
                                OS: cleanStr(row.OS),
                                usageType: cleanStr(row.usageType),
                                usageTypeDescription: cleanStr(row.usageTypeDescription),
                                isActive: row.isActive === '1' || row.isActive?.toLowerCase() === 'true',
                                vendorId: parseInt(row.vendorId) || null
                            });
                            successCount++;
                        } catch (insertErr) {
                            console.error('Row insert error:', insertErr.message);
                            failCount++;
                            errors.push(`Failed to insert ${row.assetID || 'Unknown'}: ${insertErr.message}`);
                        }
                    }

                    // Clean up the uploaded file
                    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);

                    res.status(200).json({
                        success: true,
                        message: `Upload complete. Added: ${successCount}, Failed/Skipped: ${failCount}`,
                        errors: errors
                    });

                } catch (error) {
                    res.status(500).json({ success: false, message: error.message });
                }
            });

    } catch (error) {
        console.error('❌ bulkUploadAssets error:', error);
        res.status(500).json({ success: false, message: 'Error processing file' });
    }
};

// ============================================
// Asset Report Download All Column
// ============================================

exports.getAssetsReportAllpreviousworking = async (req, res) => {
    try {
        const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
        const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);
        const {
            search = '',
            status,
            location,
            department,
            assetType,
            showInactive = 'false',
            isExport = 'false'
        } = req.query;

        // Ultra-fast NOLOCK SQL query for full Excel Report (bypasses pagination limit & locks)
        if (isExport === 'true') {
            const assetTable = AssetMaster.getTableName();
            const locTable = LocationMaster.getTableName();
            const deptTable = DepartmentMaster.getTableName();
            const statusTable = AssetstatusMaster.getTableName();
            const condTable = AssetconditionMaster.getTableName();
            const warrantyTable = WarrantystatusMaster.getTableName();
            const empTable = EmployeeMaster.getTableName();
            const typeTable = AssetType.getTableName();
            const vendorTable = VendorMaster.getTableName();

            const conditions = [];
            const replacements = {};

            if (showInactive !== 'true') {
                conditions.push('a.isActive = 1');
            }
            if (status) {
                conditions.push('a.assetstatusId = :status');
                replacements.status = Number(status);
            }
            if (location) {
                conditions.push('a.locationId = :location');
                replacements.location = Number(location);
            }
            if (department) {
                conditions.push('a.departmentId = :department');
                replacements.department = Number(department);
            }
            if (assetType) {
                conditions.push('a.assetTypeID = :assetType');
                replacements.assetType = Number(assetType);
            }
            if (search && search.trim() !== '') {
                conditions.push(`(
                    a.assetID LIKE :term OR
                    a.brand LIKE :term OR
                    a.model LIKE :term OR
                    a.serialNumber LIKE :term OR
                    t.assetTypeName LIKE :term OR
                    loc.locationName LIKE :term OR
                    dept.deptName LIKE :term OR
                    emp.employeeName LIKE :term
                )`);
                replacements.term = `%${search.trim()}%`;
            }

            const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

            const exportRows = await AssetMaster.sequelize.query(
                `
                SELECT
                    a.*,
                    t.assetTypeName AS [assetType.assetTypeName],
                    loc.locationName AS [location.locationName],
                    dept.deptName AS [department.deptName],
                    st.assetstatusName AS [assetStatus.assetstatusName],
                    cd.assetconditionName AS [assetCondition.assetconditionName],
                    ws.warrantystatusName AS [warrantyStatus.warrantystatusName],
                    emp.employeeName AS [assignedEmployee.employeeName],
                    v.vendorName AS [vendor.vendorName]
                FROM [${assetTable}] a WITH (NOLOCK)
                LEFT JOIN [${typeTable}] t WITH (NOLOCK) ON a.assetTypeID = t.id
                LEFT JOIN [${locTable}] loc WITH (NOLOCK) ON a.locationId = loc.id
                LEFT JOIN [${deptTable}] dept WITH (NOLOCK) ON a.departmentId = dept.id
                LEFT JOIN [${statusTable}] st WITH (NOLOCK) ON a.assetstatusId = st.id
                LEFT JOIN [${condTable}] cd WITH (NOLOCK) ON a.assetconditionId = cd.id
                LEFT JOIN [${warrantyTable}] ws WITH (NOLOCK) ON a.warrantystatusid = ws.id
                LEFT JOIN [${empTable}] emp WITH (NOLOCK) ON a.employeecode = emp.employeeCode
                LEFT JOIN [${vendorTable}] v WITH (NOLOCK) ON a.vendorId = v.id
                ${whereSql}
                ORDER BY a.id DESC
                `,
                {
                    replacements,
                    type: AssetMaster.sequelize.QueryTypes.SELECT,
                    nest: true
                }
            );

            return res.json({
                success: true,
                data: exportRows
            });
        }

        const whereClause = {};

        // ✅ Default: hide scrapped/written-off assets
        if (showInactive !== 'true') {
            whereClause.isActive = true;
        }

        // Search filter
        if (search) {
            whereClause[Op.or] = [
                { assetID: { [Op.like]: `%${search}%` } },
                { brand: { [Op.like]: `%${search}%` } },
                { model: { [Op.like]: `%${search}%` } },
                { serialNumber: { [Op.like]: `%${search}%` } },
                { '$assetType.assetTypeName$': { [Op.like]: `%${search}%` } },
                { '$location.locationName$': { [Op.like]: `%${search}%` } },
                { '$department.deptName$': { [Op.like]: `%${search}%` } }
            ];
        }

        // Status filter
        if (status) {
            whereClause.assetstatusId = status;
        }

        // Location filter
        if (location) {
            whereClause.locationId = location;
        }

        // Department filter
        if (department) {
            whereClause.departmentId = department;
        }

        if (assetType) {
            whereClause.assetTypeID = assetType;
        }

        const { count, rows } = await AssetMaster.findAndCountAll({
            where: whereClause,
            include: [
                { model: LocationMaster, as: 'location' },
                { model: DepartmentMaster, as: 'department' },
                { model: AssetstatusMaster, as: 'assetStatus' },
                { model: AssetconditionMaster, as: 'assetCondition' },
                { model: WarrantystatusMaster, as: 'warrantyStatus' },
                { model: EmployeeMaster, as: 'assignedEmployee' },
                { model: AssetType, as: 'assetType' },
                { model: VendorMaster, as: 'vendor' }
            ],
            limit,
            offset: (page - 1) * limit,
            order: [['id', 'DESC']]
        });

        res.json({
            success: true,
            data: rows,
            pagination: {
                total: count,
                page,
                limit,
                totalPages: Math.ceil(count / limit)
            }
        });
    } catch (error) {
        console.error('Error in getAllAssets:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching assets',
            error: error.message
        });
    }
};

// ============================================
// Asset Report Download All Column
// ============================================

exports.getAssetsReportAll = async (req, res) => {
    try {
        const {
            search = '',
            status,
            location,
            department,
            assetType,
            showInactive = 'false'
        } = req.query;

        const assetTable = AssetMaster.getTableName();
        const locTable = LocationMaster.getTableName();
        const deptTable = DepartmentMaster.getTableName();
        const statusTable = AssetstatusMaster.getTableName();
        const condTable = AssetconditionMaster.getTableName();
        const warrantyTable = WarrantystatusMaster.getTableName();
        const empTable = EmployeeMaster.getTableName();
        const typeTable = AssetType.getTableName();
        const vendorTable = VendorMaster.getTableName();

        const conditions = [];
        const replacements = {};

        if (showInactive !== 'true') {
            conditions.push('isActive = 1');
        }
        if (status) {
            conditions.push('assetstatusId = :status');
            replacements.status = Number(status);
        }
        if (location) {
            conditions.push('locationId = :location');
            replacements.location = Number(location);
        }
        if (department) {
            conditions.push('departmentId = :department');
            replacements.department = Number(department);
        }
        if (assetType) {
            conditions.push('assetTypeID = :assetType');
            replacements.assetType = Number(assetType);
        }

        const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
        const qOpts = { type: AssetMaster.sequelize.QueryTypes.SELECT };

        // Run all 9 simple single-table NOLOCK reads in parallel (zero SQL join overhead)
        const [
            assets,
            types,
            locations,
            departments,
            statuses,
            conditionsList,
            warranties,
            employees,
            vendors
        ] = await Promise.all([
            AssetMaster.sequelize.query(
                `SELECT * FROM [${assetTable}] WITH (NOLOCK) ${whereSql} ORDER BY id DESC`,
                { replacements, ...qOpts }
            ),
            AssetMaster.sequelize.query(`SELECT id, assetTypeName FROM [${typeTable}] WITH (NOLOCK)`, qOpts),
            AssetMaster.sequelize.query(`SELECT id, locationName FROM [${locTable}] WITH (NOLOCK)`, qOpts),
            AssetMaster.sequelize.query(`SELECT id, deptName FROM [${deptTable}] WITH (NOLOCK)`, qOpts),
            AssetMaster.sequelize.query(`SELECT id, assetstatusName FROM [${statusTable}] WITH (NOLOCK)`, qOpts),
            AssetMaster.sequelize.query(`SELECT id, assetconditionName FROM [${condTable}] WITH (NOLOCK)`, qOpts),
            AssetMaster.sequelize.query(`SELECT id, warrantystatusName FROM [${warrantyTable}] WITH (NOLOCK)`, qOpts),
            AssetMaster.sequelize.query(`SELECT employeeCode, employeeName FROM [${empTable}] WITH (NOLOCK)`, qOpts),
            AssetMaster.sequelize.query(`SELECT id, vendorName FROM [${vendorTable}] WITH (NOLOCK)`, qOpts),
        ]);

        // Build O(1) lookup maps in memory
        const typeMap = new Map(types.map((r) => [r.id, r.assetTypeName]));
        const locMap = new Map(locations.map((r) => [r.id, r.locationName]));
        const deptMap = new Map(departments.map((r) => [r.id, r.deptName]));
        const statusMap = new Map(statuses.map((r) => [r.id, r.assetstatusName]));
        const condMap = new Map(conditionsList.map((r) => [r.id, r.assetconditionName]));
        const warrantyMap = new Map(warranties.map((r) => [r.id, r.warrantystatusName]));
        const empMap = new Map(
            employees
                .filter((r) => r.employeeCode)
                .map((r) => [String(r.employeeCode).trim(), r.employeeName])
        );
        const vendorMap = new Map(vendors.map((r) => [r.id, r.vendorName]));

        // Hydrate nested master names & apply text search in memory
        const term = search && search.trim() !== '' ? search.trim().toLowerCase() : '';

        const exportRows = assets
            .map((a) => {
                const assetTypeName = typeMap.get(a.assetTypeID) || null;
                const locationName = locMap.get(a.locationId) || null;
                const deptName = deptMap.get(a.departmentId) || null;
                const assetstatusName = statusMap.get(a.assetstatusId) || null;
                const assetconditionName = condMap.get(a.assetconditionId) || null;
                const warrantystatusName = warrantyMap.get(a.warrantystatusid) || null;
                const employeeName = a.employeecode ? empMap.get(String(a.employeecode).trim()) || null : null;
                const vendorName = vendorMap.get(a.vendorId) || null;

                return {
                    ...a,
                    assetType: { assetTypeName },
                    location: { locationName },
                    department: { deptName },
                    assetStatus: { assetstatusName },
                    assetCondition: { assetconditionName },
                    warrantyStatus: { warrantystatusName },
                    assignedEmployee: { employeeName },
                    vendor: { vendorName },
                };
            })
            .filter((row) => {
                if (!term) return true;
                return [
                    row.assetID,
                    row.brand,
                    row.model,
                    row.serialNumber,
                    row.assetType?.assetTypeName,
                    row.location?.locationName,
                    row.department?.deptName,
                    row.assignedEmployee?.employeeName,
                ].some((val) => val && String(val).toLowerCase().includes(term));
            });

        return res.json({
            success: true,
            data: exportRows
        });
    } catch (error) {
        console.error('Error in getAssetsReportAll:', error);
        return res.status(500).json({
            success: false,
            message: 'Error fetching assets',
            error: error.message
        });
    }
};
