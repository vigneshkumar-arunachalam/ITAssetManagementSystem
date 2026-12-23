const express = require('express');
const router = express.Router();
const { LocationMaster, DepartmentMaster, DesignationMaster,  AssetstatusMaster,     
    AssetconditionMaster,  
    WarrantystatusMaster,AssetType } = require('../models');

// Get all locations
router.get('/locations', async (req, res) => {
    try {
        const locations = await LocationMaster.findAll({
            attributes: ['id', 'locationName', 'locationShortName', 'locationCode', 'isActive'],
            where: { isActive: true },
            order: [['locationName', 'ASC']]
        });
        res.json({
            success: true,
            data: locations
        });
    } catch (error) {
        console.error('Error fetching locations:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching locations',
            error: error.message
        });
    }
});

// Get all departments
router.get('/departments', async (req, res) => {
    try {
        const departments = await DepartmentMaster.findAll({
            attributes: ['id', 'deptName', 'departmentShortName', 'deptCode','isActive'], // Include departmentShortName
            where: { isActive: true },
            order: [['deptName', 'ASC']]
        });
        res.json({
            success: true,
            data: departments
        });
    } catch (error) {
        console.error('Error fetching departments:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching departments',
            error: error.message
        });
    }
});

// Get all designations
router.get('/designations', async (req, res) => {
    try {
        const designations = await DesignationMaster.findAll({
            attributes: ['id', 'designationName', 'designationShortName', 'designationCode', 'isActive'],
            where: { isActive: true },
            order: [['designationName', 'ASC']]
        });
        res.json({
            success: true,
            data: designations
        });
    } catch (error) {
        console.error('Error fetching designations:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching designations',
            error: error.message
        });
    }
});

// Get all asset statuses
router.get('/assetstatuses', async (req, res) => {
    try {
        const assetStatuses = await AssetstatusMaster.findAll({
            order: [['assetstatusName', 'ASC']]
        });
        res.json({ 
            success: true, 
            data: assetStatuses 
        });
    } catch (error) {
        console.error('Error fetching asset statuses:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching asset statuses',
            error: error.message 
        });
    }
});
// Get all asset conditions
router.get('/assetconditions', async (req, res) => {
    try {
        const assetConditions = await AssetconditionMaster.findAll({
            order: [['assetconditionName', 'ASC']]
        });
        res.json({ 
            success: true, 
            data: assetConditions 
        });
    } catch (error) {
        console.error('Error fetching asset conditions:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching asset conditions',
            error: error.message 
        });
    }
});
// Get all asset types
router.get('/assettypes', async (req, res) => {
    try {
        const assetTypes = await AssetType.findAll({
            where: { isActive: true },
            order: [['assetTypeName', 'ASC']]
        });
        res.json({
            success: true,
            data: assetTypes
        });
    } catch (error) {
        console.error('Error fetching asset types:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching asset types',
            error: error.message
        });
    }
});
// Get all warranty statuses
router.get('/warrantystatuses', async (req, res) => {
    try {
        const warrantyStatuses = await WarrantystatusMaster.findAll({
            order: [['warrantystatusName', 'ASC']]
        });
        res.json({ 
            success: true, 
            data: warrantyStatuses 
        });
    } catch (error) {
        console.error('Error fetching warranty statuses:', error);
        res.status(500).json({ 
            success: false, 
            message: 'Error fetching warranty statuses',
            error: error.message 
        });
    }
});

module.exports = router;