const { SLAMaster } = require('../models');

// Helper: converts empty string "" to null
const toNullableInt = (val) => (val === '' || val === null || val === undefined ? null : Number(val));
const toNullableStr = (val) => (val === '' || val === null || val === undefined ? null : val);

// POST /ASSETAPI/api/sla-masters
exports.createSLAMaster = async (req, res) => {
  try {
    const {
      ticketTypeID,
      ticketSubCategoryId,
      assetID,
      issueTypeId,
      otherIssueDescription,
      locationId,
      remark,
      userPriorityId,
      expectedClosingDate,
      ITPriorityId,
      ITClosingDate,
      ITResourceId,
      generalRequirement,
    } = req.body;

    if (!ticketTypeID) {
      return res.status(400).json({
        success: false,
        message: 'ticketTypeID is required',
      });
    }

    const newRecord = await SLAMaster.create({
      ticketTypeID: Number(ticketTypeID),
      ticketSubCategoryId: toNullableInt(ticketSubCategoryId),
      assetID: toNullableStr(assetID),
      issueTypeId: toNullableInt(issueTypeId),
      otherIssueDescription: toNullableStr(otherIssueDescription),
      locationId: toNullableInt(locationId),
      remark: toNullableStr(remark),
      userPriorityId: toNullableInt(userPriorityId),
      expectedClosingDate: toNullableStr(expectedClosingDate),
      ITPriorityId: toNullableInt(ITPriorityId),
      ITClosingDate: toNullableStr(ITClosingDate),
      ITResourceId: toNullableInt(ITResourceId),
      generalRequirement: toNullableStr(generalRequirement),
    });

    return res.status(201).json({
      success: true,
      message: 'SLA ticket created successfully',
      data: newRecord,
    });
  } catch (error) {
    console.error('Error creating SLA Master:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to create SLA ticket',
      error: error.message,
    });
  }
};

// GET /ASSETAPI/api/sla-masters
exports.getAllSLAMasters = async (req, res) => {
  try {
    const records = await SLAMaster.findAll({
      where: { isActive: true },
      order: [['id', 'DESC']],
    });

    return res.status(200).json({
      success: true,
      message: 'SLA tickets fetched successfully',
      data: records,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch SLA tickets',
      error: error.message,
    });
  }
};
