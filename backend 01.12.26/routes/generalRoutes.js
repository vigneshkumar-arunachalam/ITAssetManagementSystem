const express=require('express');
const router=express.Router();
const ticketCategoryController=require('../controllers/ticketCategoryController');
const ticketSubCategoryController=require('../controllers/ticketSubCategoryController');
const ticketIssueTypeController = require('../controllers/ticketIssueTypeController');
const slaMasterController = require('../controllers/slaMasterController');
// GET /ASSETAPI/api/ticket-categories
router.get('/ticket-categories', ticketCategoryController.getAllCategories);

// GET /ASSETAPI/api/ticket-subcategories
router.get('/ticket-subcategories', ticketSubCategoryController.getSubCategoriesByCategory);

// GET /ASSETAPI/api/ticket-issue-types===previously worked fine
// router.get('/ticket-issue-types', ticketIssueTypeController.getIssueTypesBySubCategory);

// GET /ASSETAPI/api/ticket-issue-types
router.get('/ticket-issue-types', ticketIssueTypeController.getIssueTypes);

// get it resources or get IT Employees
router.get('/it-resources',ticketIssueTypeController.getITResources);


// POST-insert SLA masters

router.post('/sla-masters', slaMasterController.createSLAMaster);
// Get- SLA masters
router.get('/sla-masters', slaMasterController.getAllSLAMasters);

// reassign tickets
router.put('/sla-masters/:id/reassign', slaMasterController.reassignTicket);
// Get- SLA masters by specific id
router.get('/sla-masters/:id', slaMasterController.getSLAMasterById);
// put-Update SLA masters by specific id
router.put('/sla-masters/:id', slaMasterController.updateSLAMaster);
//delete SLA master by specific id
router.delete('/sla-masters/:id', slaMasterController.deleteSLAMaster);

//sla dashboard
router.get('/sla-dashboard', slaMasterController.getSLADashboard);


router.get('/it-engineers', slaMasterController.getITDepartmentEmployees);




module.exports=router;