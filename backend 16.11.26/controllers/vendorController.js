const { VendorMaster, AssetMaster } = require('../models');
const { Op } = require('sequelize');

// ============================================
// LIST (with search + activeOnly toggle)
// ============================================
exports.getAllVendors = async (req, res) => {
  try {
    const { activeOnly = 'true', search = '' } = req.query;

    const where = {};
    if (activeOnly === 'true') where.isActive = true;

    if (search) {
      where[Op.or] = [
        { vendorName: { [Op.like]: `%${search}%` } },
        { vendorCode: { [Op.like]: `%${search}%` } }
      ];
    }

    const vendors = await VendorMaster.findAll({
      where,
      order: [['vendorName', 'ASC']]
    });

    res.json({ success: true, data: vendors });
  } catch (error) {
    console.error('❌ getAllVendors error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================
// GET BY ID
// ============================================
exports.getVendorById = async (req, res) => {
  try {
    const vendor = await VendorMaster.findByPk(req.params.id);
    if (!vendor) return res.status(404).json({ success: false, message: 'Not found' });
    res.json({ success: true, data: vendor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================
// CREATE
// ============================================
exports.createVendor = async (req, res) => {
  try {
    const {
      vendorName, vendorCode, phone, email, address,
      gstNumber, contactPerson, isActive
    } = req.body;

    if (!vendorName || !vendorCode) {
      return res.status(400).json({
        success: false,
        message: 'vendorName and vendorCode are required'
      });
    }

    const existing = await VendorMaster.findOne({ where: { vendorCode } });
    if (existing) {
      return res.status(400).json({
        success: false,
        message: `Vendor code '${vendorCode}' already exists`
      });
    }

    const vendor = await VendorMaster.create({
      vendorName,
      vendorCode,
      phone: phone || null,
      email: email || null,
      address: address || null,
      gstNumber: gstNumber || null,
      contactPerson: contactPerson || null,
      isActive: isActive !== undefined ? isActive : true
    });

    res.status(201).json({
      success: true,
      message: 'Vendor created',
      data: vendor
    });
  } catch (error) {
    console.error('❌ createVendor error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================
// UPDATE
// ============================================
exports.updateVendor = async (req, res) => {
  try {
    const vendor = await VendorMaster.findByPk(req.params.id);
    if (!vendor) return res.status(404).json({ success: false, message: 'Not found' });

    const {
      vendorName, vendorCode, phone, email, address,
      gstNumber, contactPerson, isActive
    } = req.body;

    // Check code uniqueness if changed
    if (vendorCode && vendorCode !== vendor.vendorCode) {
      const existing = await VendorMaster.findOne({ where: { vendorCode } });
      if (existing) {
        return res.status(400).json({
          success: false,
          message: `Vendor code '${vendorCode}' already exists`
        });
      }
    }

    await vendor.update({
      vendorName: vendorName || vendor.vendorName,
      vendorCode: vendorCode || vendor.vendorCode,
      phone: phone !== undefined ? phone : vendor.phone,
      email: email !== undefined ? email : vendor.email,
      address: address !== undefined ? address : vendor.address,
      gstNumber: gstNumber !== undefined ? gstNumber : vendor.gstNumber,
      contactPerson: contactPerson !== undefined ? contactPerson : vendor.contactPerson,
      isActive: isActive !== undefined ? isActive : vendor.isActive
    });

    res.json({ success: true, message: 'Vendor updated', data: vendor });
  } catch (error) {
    console.error('❌ updateVendor error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================
// SOFT DELETE (deactivate)
// ============================================
exports.deleteVendor = async (req, res) => {
  try {
    const vendor = await VendorMaster.findByPk(req.params.id);
    if (!vendor) return res.status(404).json({ success: false, message: 'Not found' });

    // Check if vendor is used in any active asset
    const linkedAssets = await AssetMaster.count({
      where: { vendorId: vendor.id, isActive: true }
    });

    // Still soft-delete, but warn
    await vendor.update({ isActive: false });

    res.json({
      success: true,
      message: linkedAssets > 0
        ? `Vendor deactivated (used in ${linkedAssets} asset(s))`
        : 'Vendor deactivated',
      data: vendor
    });
  } catch (error) {
    console.error('❌ deleteVendor error:', error.message);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ============================================
// REACTIVATE
// ============================================
exports.reactivateVendor = async (req, res) => {
  try {
    const vendor = await VendorMaster.findByPk(req.params.id);
    if (!vendor) return res.status(404).json({ success: false, message: 'Not found' });

    await vendor.update({ isActive: true });

    res.json({ success: true, message: 'Vendor reactivated', data: vendor });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};