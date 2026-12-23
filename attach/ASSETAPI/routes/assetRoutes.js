const express = require('express');
const router = express.Router();
const assetController = require('../controllers/assetController');
const multer = require('multer');
const upload = multer({ dest: 'uploads/' }); // Creates a temporary 'uploads' folder
const dashboardController = require('../controllers/dashboardController');

// ============================================
// GET Routes
// ============================================
// Get all assets (with pagination)
router.get('/', assetController.getAllAssets);

// Add these routes
router.get('/dashboard/lookups', dashboardController.getDashboardLookups);
router.get('/dashboard/metrics', dashboardController.getDashboardData);

// get - download all asset reports
router.get('/getAssetsReportAll', assetController.getAssetsReportAll);

// Get all assets (unpaginated)
router.get('/all', assetController.getAllAssetsUnpaginated);

// ✅ Get next asset number (MUST be before /:id)
router.get('/next-number', assetController.getNextAssetNumber);

// Get assets assigned to an employee
router.get('/employee/:employeecode', assetController.getAssetsByEmployeeCode);

// Get asset by ID
router.get('/:id', assetController.getAssetById);

// Get asset by Asset ID (string)
router.get('/assetid/:assetId', assetController.getAssetByAssetId);

// Get assets by location
router.get('/location/:locationId', assetController.getAssetsByLocation);

// Get assets by department
router.get('/department/:departmentId', assetController.getAssetsByDepartment);

// Get assets by status
router.get('/status/:statusId', assetController.getAssetsByStatus);

// Get assets by condition
router.get('/condition/:conditionId', assetController.getAssetsByCondition);

// ============================================
// POST Routes
// ============================================
// Create new asset
router.post('/', assetController.createAsset);

// Bulk delete assets
router.post('/bulk-delete', assetController.bulkDeleteAssets);

// Assign asset to employee
router.post('/:id/assign', assetController.assignAsset);

// ============================================
// PUT Routes
// ============================================
// Update asset
router.put('/:id', assetController.updateAsset);

// Unassign asset
router.put('/:id/unassign', assetController.unassignAsset);

// ============================================
// DELETE Routes
// ============================================
// Delete asset
router.delete('/:id', assetController.deleteAsset);

// csv asset master update
router.post('/bulk-upload', upload.single('file'), assetController.bulkUploadAssets);






module.exports = router;