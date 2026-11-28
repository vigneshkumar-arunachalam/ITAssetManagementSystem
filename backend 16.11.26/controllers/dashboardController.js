const { 
    AssetMaster, 
    LocationMaster, 
    DepartmentMaster, 
    AssetstatusMaster, 
    AssetconditionMaster, 
    AssetType, 
    VendorMaster 
} = require('../models');
const { Op } = require('sequelize');

// ============================================
// 1. GET LOOKUPS (For the 7 Dropdowns)
// ============================================
exports.getDashboardLookups = async (req, res) => {
    try {
        const [
            assetTypes, locations, departments, 
            statuses, conditions, vendors
        ] = await Promise.all([
            // 1. Removed the 'order' to prevent 500 errors
            AssetType.findAll({ where: { isActive: true } }),
            LocationMaster.findAll({ where: { isActive: true } }),
            DepartmentMaster.findAll({ where: { isActive: true } }),
            AssetstatusMaster.findAll({ where: { isActive: true } }),
            AssetconditionMaster.findAll({ where: { isActive: true } }),
            VendorMaster.findAll({ where: { isActive: true } })
        ]);

        res.json({
            success: true,
            data: {
                assetTypes,
                locations,
                departments,
                statuses,
                conditions,
                vendors,
                usageTypes: ['common', 'individual']
            }
        });
    } catch (error) {
        // 🔴 THIS will print the exact error to your Node.js terminal
        console.error('🔴 Error in getDashboardLookups:', error.message);
        res.status(500).json({ success: false, message: error.message });
    }
};

// ============================================
// 2. GET DASHBOARD METRICS (Filtered Totals & Charts)
// ============================================
exports.getDashboardData = async (req, res) => {
    try {
        // 1. Build the dynamic WHERE clause based on selected filters
        const whereClause = { isActive: true }; // Default: only active assets

        if (req.query.assetTypeID) whereClause.assetTypeID = req.query.assetTypeID;
        if (req.query.locationId) whereClause.locationId = req.query.locationId;
        if (req.query.departmentId) whereClause.departmentId = req.query.departmentId;
        if (req.query.assetstatusId) whereClause.assetstatusId = req.query.assetstatusId;
        if (req.query.assetconditionId) whereClause.assetconditionId = req.query.assetconditionId;
        if (req.query.vendorId) whereClause.vendorId = req.query.vendorId;
        if (req.query.usageType) whereClause.usageType = req.query.usageType;

        // 2. Run all required queries in parallel for maximum performance
        const [
            totalAssets,
            commonCount,
            individualCount,
            byAssetType,
            byLocation,
            byDepartment,
            byStatus,
            byCondition,
            byVendor
        ] = await Promise.all([
            // Total Count
            AssetMaster.count({ where: whereClause }),
            
            // Usage Type Split
            AssetMaster.count({ where: { ...whereClause, usageType: 'common' } }),
            AssetMaster.count({ where: { ...whereClause, usageType: 'individual' } }),

            // Grouped Data (using Sequelize group by)
            AssetMaster.findAll({
                where: whereClause,
                attributes: ['assetTypeID', [AssetMaster.sequelize.fn('COUNT', AssetMaster.sequelize.col('id')), 'count']],
                group: ['assetTypeID'],
                raw: true
            }),
            AssetMaster.findAll({
                where: whereClause,
                attributes: ['locationId', [AssetMaster.sequelize.fn('COUNT', AssetMaster.sequelize.col('id')), 'count']],
                group: ['locationId'],
                raw: true
            }),
            AssetMaster.findAll({
                where: whereClause,
                attributes: ['departmentId', [AssetMaster.sequelize.fn('COUNT', AssetMaster.sequelize.col('id')), 'count']],
                group: ['departmentId'],
                raw: true
            }),
            AssetMaster.findAll({
                where: whereClause,
                attributes: ['assetstatusId', [AssetMaster.sequelize.fn('COUNT', AssetMaster.sequelize.col('id')), 'count']],
                group: ['assetstatusId'],
                raw: true
            }),
            AssetMaster.findAll({
                where: whereClause,
                attributes: ['assetconditionId', [AssetMaster.sequelize.fn('COUNT', AssetMaster.sequelize.col('id')), 'count']],
                group: ['assetconditionId'],
                raw: true
            }),
            AssetMaster.findAll({
                where: whereClause,
                attributes: ['vendorId', [AssetMaster.sequelize.fn('COUNT', AssetMaster.sequelize.col('id')), 'count']],
                group: ['vendorId'],
                raw: true
            })
        ]);

        // 3. Send response
        res.json({
            success: true,
            data: {
                totals: {
                    totalAssets,
                    common: commonCount,
                    individual: individualCount
                },
                charts: {
                    byAssetType,
                    byLocation,
                    byDepartment,
                    byStatus,
                    byCondition,
                    byVendor
                }
            }
        });

    } catch (error) {
        console.error('Error in getDashboardData:', error);
        res.status(500).json({ success: false, message: 'Error fetching dashboard data', error: error.message });
    }
};