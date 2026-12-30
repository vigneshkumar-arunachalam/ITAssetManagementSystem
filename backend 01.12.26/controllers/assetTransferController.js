const {
  AssetTransfer, AssetMaster, EmployeeMaster,
  LocationMaster, DepartmentMaster, AssetconditionMaster,
  AssetstatusMaster,
  WarrantystatusMaster,
  AssetType
} = require('../models');
const { Op } = require('sequelize');
const sequelize=require('../config/db');

const INCLUDE = [
  { model: AssetMaster, as: 'asset', attributes: ['id', 'assetID', 'brand', 'model', 'serialNumber', 'employeecode', 'locationId', 'departmentId', 'assetconditionId'] },
  { model: EmployeeMaster, as: 'newEmployee', attributes: ['employeeCode', 'employeeName'] },
  { model: EmployeeMaster, as: 'sourceEmployee', attributes: ['employeeCode', 'employeeName'] },
  { model: LocationMaster, as: 'newLocation', attributes: ['id', 'locationName'] },
  { model: LocationMaster, as: 'sourceLocation', attributes: ['id', 'locationName'] },
  { model: DepartmentMaster, as: 'newDepartment', attributes: ['id', 'deptName'] },
  { model: DepartmentMaster, as: 'sourceDepartment', attributes: ['id', 'deptName'] },
  { model: AssetconditionMaster, as: 'assetCondition', attributes: ['id', 'assetconditionName'] }
];

const MAX_PAGE_SIZE = 100;

// ============================================
// LIST
// ============================================
exports.getAllTransfers = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), MAX_PAGE_SIZE);
    const search = (req.query.search || '').trim();
    const transferType = (req.query.transferType || '').trim();
    const offset = (page - 1) * limit;

    const whereClause = {};

    if (transferType) {
      whereClause.transferType = transferType;
    }

    if (search) {
      whereClause[Op.or] = [
        { assetName: { [Op.like]: `%${search}%` } },
        { transferType: { [Op.like]: `%${search}%` } }
      ];
    }

    const { count, rows } = await AssetTransfer.findAndCountAll({
      where: whereClause,
      include: INCLUDE,
      limit,
      offset,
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
    console.error('❌ getAllTransfers error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================
// GET BY ID
// ============================================
exports.getTransferById = async (req, res) => {
  try {
    const t = await AssetTransfer.findByPk(req.params.id, { include: INCLUDE });
    if (!t) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: t });
  } catch (error) {
    console.error('❌ getTransferById error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================
// CREATE
// ============================================

// ✅ New Asset Status IDs (Stock, Active, Repair removed)
const ASSET_STATUS = {
  SCRAP: 16,
  IDLE: 17,
  IN_USE: 18
};

exports.createTransfer = async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const {
      assetId,
      assetName,
      transferDate,
      transferType,
      sourceDepartmentId,
      sourceLocationId,     // Optional: pass current locationId from frontend if available
      sourceEmployeeCode,   // Optional: pass current employeecode from frontend if available
      newDepartmentId,
      newEmployeeCode,
      newLocationId,
      assetConditionId,
      remarks,
      status,

      assetIssue,
      assetIssueDate,
      actionTaken,
      actionTakenDate,
      vendorName,
      vendorBillNo,
      cost,
      idleFromDate,
      inUseFromDate,
      sparesJson,
      sparesCost,
    } = req.body;

    if (!assetId || !transferDate) {
      await t.rollback();
      return res.status(400).json({
        success: false,
        message: 'assetId and transferDate are required',
      });
    }

    // 1. Row-lock the asset inside the transaction so concurrent requests wait in line
    const asset = await AssetMaster.findByPk(assetId, {
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (!asset) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Asset not found' });
    }

    const finalType = transferType || 'Transfer';

    // 2. Block if an open/pending transfer already exists for this asset
    const pendingTransfer = await AssetTransfer.findOne({
      where: {
        assetId,
        status: { [Op.in]: ['Pending', 'In Transit'] },
      },
      transaction: t,
    });

    if (pendingTransfer) {
      await t.rollback();
      return res.status(409).json({
        success: false,
        message: `Transfer blocked: ${asset.assetID} already has a ${pendingTransfer.status} transfer.`,
      });
    }

    // 3. Stale-form guard: block if another engineer already moved this asset from its expected source
    if (
      sourceLocationId !== undefined &&
      sourceLocationId !== null &&
      sourceLocationId !== '' &&
      Number(asset.locationId) !== Number(sourceLocationId)
    ) {
      await t.rollback();
      return res.status(409).json({
        success: false,
        message: `Conflict: ${asset.assetID} was already transferred to another location. Please refresh the list.`,
      });
    }

    if (
      sourceEmployeeCode &&
      asset.employeecode &&
      String(asset.employeecode).trim() !== String(sourceEmployeeCode).trim()
    ) {
      await t.rollback();
      return res.status(409).json({
        success: false,
        message: `Conflict: ${asset.assetID} is now assigned to ${asset.employeecode}. Please refresh the list.`,
      });
    }

    // 4. Duplicate-submission guard: block identical Transfer within 2 minutes (e.g., double-click or race)
    if (finalType === 'Transfer') {
      const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);
      const duplicateRecent = await AssetTransfer.findOne({
        where: {
          assetId,
          transferType: 'Transfer',
          newLocationId: newLocationId || null,
          newEmployeeCode: newEmployeeCode || null,
          createdAt: { [Op.gte]: twoMinutesAgo },
        },
        transaction: t,
      });

      if (duplicateRecent) {
        await t.rollback();
        return res.status(409).json({
          success: false,
          message: `Duplicate blocked: ${asset.assetID} was already transferred to this destination just moments ago.`,
        });
      }
    }

    // 5. Create the transfer record
    const transfer = await AssetTransfer.create(
      {
        assetId,
        assetName: `${asset.brand || ''} ${asset.model || ''}`.trim() || asset.assetID,
        transferDate,
        transferType: finalType,
        sourceEmployeeCode: asset.employeecode || null,
        sourceLocationId: asset.locationId || null,
        sourceDepartmentId: sourceDepartmentId || asset.departmentId || null,
        newDepartmentId: newDepartmentId || null,
        newEmployeeCode: newEmployeeCode || null,
        newLocationId: newLocationId || null,
        assetConditionId: assetConditionId || null,
        remarks: remarks || null,
        status: status || 'Completed',
        assetIssue: assetIssue || null,
        assetIssueDate: assetIssueDate || null,
        actionTaken: actionTaken || null,
        actionTakenDate: actionTakenDate || null,
        vendorName: vendorName || null,
        vendorBillNo: vendorBillNo || null,
        cost: cost ? parseFloat(cost) : null,
        idleFromDate: idleFromDate || null,
        inUseFromDate: inUseFromDate || null,
        sparesJson: sparesJson || null,
        sparesCost: sparesCost ? parseFloat(sparesCost) : null,
      },
      { transaction: t }
    );

    // 6. Determine new asset status based on transfer type
    let newStatusId = asset.assetstatusId;
    let newIsActive = asset.isActive;

    switch (finalType) {
      case 'Transfer':
        newStatusId = ASSET_STATUS.IN_USE; // 18
        break;
      case 'Spares':
        newStatusId =
          asset.assetstatusId === ASSET_STATUS.IDLE
            ? ASSET_STATUS.IN_USE
            : asset.assetstatusId;
        break;
      case 'Repair Service':
      case 'Drop':
        newStatusId = ASSET_STATUS.IDLE; // 17
        break;
      case 'Write Off':
        newStatusId = ASSET_STATUS.SCRAP; // 16
        newIsActive = false;
        break;
      case 'Idle':
        newStatusId = ASSET_STATUS.IDLE; // 17
        break;
      case 'In-use':
        newStatusId = ASSET_STATUS.IN_USE; // 18
        break;
      default:
        break;
    }

    // 7. Update the asset — custodian + status atomically
    await asset.update(
      {
        employeecode: newEmployeeCode || asset.employeecode,
        locationId: newLocationId || asset.locationId,
        departmentId: newDepartmentId || asset.departmentId,
        assetconditionId: assetConditionId || asset.assetconditionId,
        assetstatusId: newStatusId,
        isActive: newIsActive,
      },
      { transaction: t }
    );

    await t.commit();

    // 8. Return the created transfer with relationships
    const created = await AssetTransfer.findByPk(transfer.id, { include: INCLUDE });

    return res.status(201).json({
      success: true,
      message: 'Transfer created',
      data: created,
    });
  } catch (error) {
    await t.rollback();
    console.error('❌ createTransfer FAILED:', error.message);
    return res.status(500).json({ success: false, message: error.message });
  }
};


// ============================================
// UPDATE
// ============================================
exports.updateTransfer = async (req, res) => {
  try {
    const t = await AssetTransfer.findByPk(req.params.id);
    if (!t) return res.status(404).json({ success: false, message: 'Not found' });

    await t.update(req.body);

    const updated = await AssetTransfer.findByPk(t.id, { include: INCLUDE });

    res.json({ success: true, message: 'Updated', data: updated });
  } catch (error) {
    console.error('❌ updateTransfer error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================
// DELETE
// ============================================
exports.deleteTransfer = async (req, res) => {
  try {
    const t = await AssetTransfer.findByPk(req.params.id);
    if (!t) return res.status(404).json({ success: false, message: 'Not found' });

    await t.destroy();

    res.json({ success: true, message: 'Deleted' });
  } catch (error) {
    console.error('❌ deleteTransfer error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================
// GET ASSET LOG — full history of a single asset
// ============================================
exports.getAssetLog = async (req, res) => {
  try {
    const { assetId } = req.params;

    const asset = await AssetMaster.findByPk(assetId, {
      include: [
        { model: LocationMaster, as: 'location' },
        { model: DepartmentMaster, as: 'department' },
        { model: EmployeeMaster, as: 'assignedEmployee', attributes: ['employeeCode', 'employeeName'] },
        { model: AssetstatusMaster, as: 'assetStatus' },
        { model: AssetconditionMaster, as: 'assetCondition' },
        { model: WarrantystatusMaster, as: 'warrantyStatus' },
        { model: AssetType, as: 'assetType' }
      ]
    });

    if (!asset) {
      return res.status(404).json({ success: false, message: 'Asset not found' });
    }

    const transfers = await AssetTransfer.findAll({
      where: { assetId },
      include: INCLUDE,
      order: [['transferDate', 'ASC'], ['id', 'ASC']]
    });

    res.json({
      success: true,
      data: { asset, transfers }
    });
  } catch (error) {
    console.error('❌ getAssetLog error:', error.message);
    res.status(500).json({ success: false, message: error.message || 'Failed to load asset log' });
  }
};

// ============================================
// ✅ REVOKE — undo write-off, restore asset
// ============================================
exports.revokeTransfer = async (req, res) => {
  try {
    const { id } = req.params;

    const transfer = await AssetTransfer.findByPk(id);
    if (!transfer) {
      return res.status(404).json({ success: false, message: 'Transfer not found' });
    }

    const asset = await AssetMaster.findByPk(transfer.assetId);
    if (!asset) {
      return res.status(404).json({ success: false, message: 'Asset not found' });
    }

    // ✅ Restore the asset to InUse (18) and make it active again
    await asset.update({
      isActive: true,
      assetstatusId: 18   // InUse
    });

    // ✅ Delete the transfer record
    await transfer.destroy();

    res.json({
      success: true,
      message: 'Write off revoked — asset restored to InUse',
      data: { assetId: asset.id, assetID: asset.assetID }
    });
  } catch (error) {
    console.error('❌ revokeTransfer error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};