const express = require('express');
const router = express.Router();
const assetTransCont = require('../controllers/assetTransferController');
const { getAllTransfers, createTransfer, getTransferById, updateTransfer, deleteTransfer,getAssetLog,revokeTransfer } = assetTransCont;

router.get('/', getAllTransfers);
router.post('/', createTransfer);
router.post('/:id/revoke', revokeTransfer);
router.get('/:id', getTransferById);
router.put('/:id', updateTransfer);
router.delete('/:id', deleteTransfer);

// router.post('/bulk-delete', bulkDeleteTransfers);
router.get('/asset-log/:assetId', getAssetLog);  
router.post('/:id/revoke', revokeTransfer);

module.exports = router;