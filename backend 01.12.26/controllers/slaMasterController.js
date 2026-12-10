const {
  SLAMaster,
  TicketCategoryMaster,
  TicketSubCategoryMaster,
  TicketIssueTypeMaster,
  EmployeeMaster,
  LocationMaster,
} = require('../models');

const { Op } = require('sequelize');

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
      raisedBy,
      ITResourceDescription,
      ITHeadDescription,
      KPIStatus,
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
      raisedBy: toNullableInt(raisedBy),
      ITResourceDescription: toNullableStr(ITResourceDescription),
      ITHeadDescription: toNullableStr(ITHeadDescription),
      KPIStatus: KPIStatus || 'Open',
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

exports.getAllSLAMasters_withoutpagination = async (req, res) => {
  try {
    const records = await SLAMaster.findAll({
      where: { isActive: true },
      include: [
        {
          model: TicketCategoryMaster,
          as: 'category',
          attributes: ['id', 'categoryName'],
        },
        {
          model: TicketSubCategoryMaster,
          as: 'subCategory',
          attributes: ['id', 'subCategoryName'],
        },
        {
          model: TicketIssueTypeMaster,
          as: 'issueType',
          attributes: ['id', 'issueTypeName'],
        },
        {
          model: EmployeeMaster,
          as: 'itResource',
          attributes: ['id', 'employeeName', 'employeeCode'],
        },
        {
          model: LocationMaster,
          as: 'location',
          attributes: ['id', 'locationName', 'locationCode', 'locationShortName'],
        },
        {
          model: EmployeeMaster,
          as: 'raisedByEmployee',
          attributes: ['id', 'employeeName', 'employeeCode'],
        },
      ],
      order: [['id', 'DESC']],
    });

    return res.status(200).json({
      success: true,
      message: 'SLA tickets fetched successfully',
      data: records,
    });
  } catch (error) {
    console.error('Error fetching SLA Masters:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch SLA tickets',
      error: error.message,
    });
  }
};



// GET /ASSETAPI/api/sla-masters?page=1&limit=10&search=LAP&ticketTypeID=1&priority=1&status=Open
exports.getAllSLAMasters = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, parseInt(req.query.limit, 10) || 10);
    const offset = (page - 1) * limit;

    const { search, ticketTypeID, priority, status } = req.query;

    // 1. Base filter: only active records
    const whereClause = { isActive: true };

    // 2. Category filter
    if (ticketTypeID) {
      whereClause.ticketTypeID = Number(ticketTypeID);
    }

    // 3. Priority filter (1 = High, 2 = Medium, 3 = Low)
    if (priority) {
      whereClause.ITPriorityId = Number(priority);
    }

    // 4. Status filter (Open, In Progress, Resolved, Closed)
    if (status) {
      whereClause.status = status;
    }

    // 5. Global Search across Asset ID, Remark, Ticket ID, or Joined Names
    if (search && search.trim() !== '') {
      const term = `%${search.trim()}%`;
      whereClause[Op.or] = [
        { assetID: { [Op.like]: term } },
        { remark: { [Op.like]: term } },
        { generalRequirement: { [Op.like]: term } },
        { '$itResource.employeeName$': { [Op.like]: term } },
        { '$raisedByEmployee.employeeName$': { [Op.like]: term } },
        { '$subCategory.subCategoryName$': { [Op.like]: term } },
        { '$issueType.issueTypeName$': { [Op.like]: term } },
        { '$location.locationName$': { [Op.like]: term } },
      ];
    }

    const { count, rows } = await SLAMaster.findAndCountAll({
      where: whereClause,
      include: [
        { model: TicketCategoryMaster, as: 'category', attributes: ['id', 'categoryName'] },
        { model: TicketSubCategoryMaster, as: 'subCategory', attributes: ['id', 'subCategoryName'] },
        { model: TicketIssueTypeMaster, as: 'issueType', attributes: ['id', 'issueTypeName'] },
        { model: EmployeeMaster, as: 'itResource', attributes: ['id', 'employeeName', 'employeeCode'] },
        { model: EmployeeMaster, as: 'raisedByEmployee', attributes: ['id', 'employeeName', 'employeeCode'] },
        { model: LocationMaster, as: 'location', attributes: ['id', 'locationName', 'locationCode', 'locationShortName'] },
      ],
      order: [['id', 'DESC']],
      limit,
      offset,
      distinct: true,
      subQuery: false, // Required when searching inside joined '$table.column$' fields with limit/offset
    });

    const totalPages = Math.ceil(count / limit);

    return res.status(200).json({
      success: true,
      message: 'SLA tickets fetched successfully',
      data: rows,
      pagination: {
        totalRecords: count,
        totalPages,
        currentPage: page,
        limit,
      },
    });
  } catch (error) {
    console.error('Error fetching SLA Masters:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch SLA tickets',
      error: error.message,
    });
  }
};


// GET /ASSETAPI/api/sla-masters/:id (Fetch single ticket for Edit page)
exports.getSLAMasterById = async (req, res) => {
  try {
    const { id } = req.params;
    const record = await SLAMaster.findOne({
      where: { id, isActive: true },
    });

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'SLA ticket not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: record,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch SLA ticket',
      error: error.message,
    });
  }
};

// PUT /ASSETAPI/api/sla-masters/:id (Update ticket details & status)
exports.updateSLAMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const record = await SLAMaster.findByPk(id);

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'SLA ticket not found',
      });
    }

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
      status,
      ITResourceDescription,
      ITHeadDescription,
      KPIStatus,
    } = req.body;

    await record.update({
      ticketTypeID: ticketTypeID ? Number(ticketTypeID) : record.ticketTypeID,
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
      status: status || record.status,
      ITResourceDescription: toNullableStr(ITResourceDescription),
      ITHeadDescription: toNullableStr(ITHeadDescription),
      KPIStatus: KPIStatus || record.KPIStatus,
    });

    return res.status(200).json({
      success: true,
      message: 'SLA ticket updated successfully',
      data: record,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to update SLA ticket',
      error: error.message,
    });
  }
};

// DELETE /ASSETAPI/api/sla-masters/:id (Soft delete by setting isActive = false)
exports.deleteSLAMaster = async (req, res) => {
  try {
    const { id } = req.params;
    const {deleteRemark}=req.body;

    if(!deleteRemark || !deleteRemark.trim()){
      return res.status(400).json({
        success:false,
        message:'Deletion remark is required',
      });

    }


    const record = await SLAMaster.findByPk(id);

    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'SLA ticket not found',
      });
    }

    await record.update({ 
      isActive: false,
      deleteRemark:deleteRemark.trim(), 
    });

    return res.status(200).json({
      success: true,
      message: 'SLA ticket deleted successfully',
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to delete SLA ticket',
      error: error.message,
    });
  }
};

