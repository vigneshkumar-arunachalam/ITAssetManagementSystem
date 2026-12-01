const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/spareDetailsController');

router.get('/', ctrl.getAllSpares);
router.post('/', ctrl.createSpare);
router.get('/:id', ctrl.getSpareById);
router.put('/:id', ctrl.updateSpare);
router.delete('/:id', ctrl.deleteSpare);
router.post('/:id/reactivate', ctrl.reactivateSpare);   // ✅ NEW
module.exports = router;