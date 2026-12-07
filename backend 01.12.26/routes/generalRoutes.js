const express=require('express');
const router=express.Router();
const ticketCategoryController=require('../controllers/ticketCategoryController');
const ticketSubCategoryController=require('../controllers/ticketSubCategoryController');
const ticketIssueTypeController = require('../controllers/ticketIssueTypeController');
// GET /ASSETAPI/api/ticket-categories
router.get('/ticket-categories', ticketCategoryController.getAllCategories);

// GET /ASSETAPI/api/ticket-subcategories
router.get('/ticket-subcategories', ticketSubCategoryController.getSubCategoriesByCategory);

// GET /ASSETAPI/api/ticket-issue-types===previously worked fine
// router.get('/ticket-issue-types', ticketIssueTypeController.getIssueTypesBySubCategory);

// GET /ASSETAPI/api/ticket-issue-types
router.get('/ticket-issue-types', ticketIssueTypeController.getIssueTypes);

module.exports=router;