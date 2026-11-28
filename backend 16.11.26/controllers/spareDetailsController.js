const { SpareDetailsMaster } = require('../models');

// ============================================
// LIST
// ============================================
exports.getAllSpares = async (req, res) => {
  try {
    const { activeOnly = 'true' } = req.query;

    const where = {};
    if (activeOnly === 'true') where.isActive = true;

    const spares = await SpareDetailsMaster.findAll({
      where,
      order: [['spareName', 'ASC']]
    });

    res.json({ success: true, data: spares });
  } catch (error) {
    console.error('❌ getAllSpares error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================
// GET BY ID
// ============================================
exports.getSpareById = async (req, res) => {
  try {
    const spare = await SpareDetailsMaster.findByPk(req.params.id);
    if (!spare) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: spare });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================
// CREATE
// ============================================
exports.createSpare = async (req, res) => {
  try {
    const { spareName, spareCode, isActive } = req.body;

    if (!spareName || !spareCode) {
      return res.status(400).json({
        success: false,
        message: 'spareName and spareCode are required'
      });
    }

    const existing = await SpareDetailsMaster.findOne({ where: { spareCode } });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `Spare code '${spareCode}' already exists`
      });
    }

    const spare = await SpareDetailsMaster.create({
      spareName,
      spareCode,
      isActive: isActive !== undefined ? isActive : true
    });

    res.status(201).json({
      success: true,
      message: 'Spare created',
      data: spare
    });
  } catch (error) {
    console.error('❌ createSpare error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================
// UPDATE
// ============================================
exports.updateSpare = async (req, res) => {
  try {
    const spare = await SpareDetailsMaster.findByPk(req.params.id);
    if (!spare) return res.status(404).json({ success: false, message: 'Not found' });

    const { spareName, spareCode, isActive } = req.body;

    if (spareCode && spareCode !== spare.spareCode) {
      const existing = await SpareDetailsMaster.findOne({ where: { spareCode } });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `Spare code '${spareCode}' already exists`
        });
      }
    }

    await spare.update({
      spareName: spareName || spare.spareName,
      spareCode: spareCode || spare.spareCode,
      isActive: isActive !== undefined ? isActive : spare.isActive
    });

    res.json({ success: true, message: 'Spare updated', data: spare });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================
// DELETE
// ============================================
// ============================================
// SOFT DELETE (deactivate instead of remove)
// ============================================
exports.deleteSpare = async (req, res) => {
  try {
    const spare = await SpareDetailsMaster.findByPk(req.params.id);
    if (!spare) return res.status(404).json({ success: false, message: 'Not found' });

    // ✅ Soft delete — set isActive = false, don't remove row
    await spare.update({ isActive: false });

    res.json({
      success: true,
      message: 'Spare deactivated (soft-deleted)',
      data: spare
    });
  } catch (error) {
    console.error('❌ deleteSpare error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================
// REACTIVATE (restore a deactivated spare)
// ============================================
exports.reactivateSpare = async (req, res) => {
  try {
    const spare = await SpareDetailsMaster.findByPk(req.params.id);
    if (!spare) return res.status(404).json({ success: false, message: 'Not found' });

    await spare.update({ isActive: true });

    res.json({
      success: true,
      message: 'Spare reactivated',
      data: spare
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};