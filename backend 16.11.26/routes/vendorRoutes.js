const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/vendorController');

router.get('/', ctrl.getAllVendors);
router.post('/', ctrl.createVendor);
router.get('/:id', ctrl.getVendorById);
router.put('/:id', ctrl.updateVendor);
router.delete('/:id', ctrl.deleteVendor);
router.patch('/:id/reactivate', ctrl.reactivateVendor);

module.exports = router;