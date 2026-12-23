const {
  sequelize,
  SLAMaster,
  TicketCategoryMaster,
  TicketSubCategoryMaster,
  TicketIssueTypeMaster,
  EmployeeMaster,
  LocationMaster,
  TicketActivityLog,
} = require('../models');

const { Op,Sequelize  } = require('sequelize');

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


// GET /ASSETAPI/api/sla-masters?page=1&limit=10&search=LAP&ticketTypeID=1&priority=1&status=Open
exports.getAllSLAMasters = async (req, res) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.max(1, parseInt(req.query.limit, 10) || 10);
    const offset = (page - 1) * limit;

    const { search, ticketTypeID, priority, fromDate, toDate, status, kpiStatus, employeeId, viewAll, isExport } = req.query;

    // 1. Base filter: only active records
    const whereClause = { isActive: true };

    // Filter to Personal Queue (assigned + self-raised) unless viewAll === 'true'
    if (employeeId && viewAll !== 'true') {
      const empIdNum = Number(employeeId);
      whereClause[Op.and] = [
        ...(whereClause[Op.and] || []),
        {
          [Op.or]: [
            { raisedBy: empIdNum },
            { ITResourceId: empIdNum },
          ],
        },
      ];
    }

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
    }else if(isExport!=='true'){
      whereClause.status={ [Op.ne]: 'Closed' };
    }

    // 4b. KPI Status filter (Open, On-time, Delayed)
    if (kpiStatus) {
      whereClause.KPIStatus = kpiStatus;
    }

    // 4c. Created Date Range filter (Timezone-safe DATE comparison)
    
    // 4c. Created Date Range filter (Timezone-safe DATE comparison)
    if (fromDate || toDate) {
      const dateConditions = [];
      if (fromDate) {
        dateConditions.push(
          Sequelize.where(
            Sequelize.cast(Sequelize.col('SLAMaster.createdAt'), 'DATE'),
            { [Op.gte]: fromDate }
          )
        );
      }
      if (toDate) {
        dateConditions.push(
          Sequelize.where(
            Sequelize.cast(Sequelize.col('SLAMaster.createdAt'), 'DATE'),
            { [Op.lte]: toDate }
          )
        );
      }
      whereClause[Op.and] = [...(whereClause[Op.and] || []), ...dateConditions];
    }

    // 5. Global Search across Asset ID, Remark, Ticket ID, or Joined Names
    const hasSearch = Boolean(search && search.trim() !== '');
    if (hasSearch) {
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

    // Ultra-fast NOLOCK SQL query for Excel Export (never blocks on SSMS locks)
    if (isExport === 'true') {
      const slaTable = SLAMaster.getTableName();
      const catTable = TicketCategoryMaster.getTableName();
      const subCatTable = TicketSubCategoryMaster.getTableName();
      const issTypeTable = TicketIssueTypeMaster.getTableName();
      const empTable = EmployeeMaster.getTableName();
      const locTable = LocationMaster.getTableName();

      const conditions = ['s.isActive = 1'];
      const replacements = {};

      if (employeeId && viewAll !== 'true') {
        conditions.push('(s.raisedBy = :empId OR s.ITResourceId = :empId)');
        replacements.empId = Number(employeeId);
      }
      if (ticketTypeID) {
        conditions.push('s.ticketTypeID = :ticketTypeID');
        replacements.ticketTypeID = Number(ticketTypeID);
      }
      if (priority) {
        conditions.push('s.ITPriorityId = :priority');
        replacements.priority = Number(priority);
      }
      if (status) {
        conditions.push('s.status = :status');
        replacements.status = status;
      }
      if (kpiStatus) {
        conditions.push('s.KPIStatus = :kpiStatus');
        replacements.kpiStatus = kpiStatus;
      }
      if (fromDate) {
        conditions.push('CAST(s.createdAt AS DATE) >= :fromDate');
        replacements.fromDate = fromDate;
      }
      if (toDate) {
        conditions.push('CAST(s.createdAt AS DATE) <= :toDate');
        replacements.toDate = toDate;
      }
      if (hasSearch) {
        conditions.push(`(
          s.assetID LIKE :term OR
          s.remark LIKE :term OR
          s.generalRequirement LIKE :term OR
          itEmp.employeeName LIKE :term OR
          reqEmp.employeeName LIKE :term OR
          subCat.subCategoryName LIKE :term OR
          issType.issueTypeName LIKE :term OR
          loc.locationName LIKE :term
        )`);
        replacements.term = `%${search.trim()}%`;
      }

      const rawRows = await SLAMaster.sequelize.query(
        `
        SELECT
          s.id,
          s.remark,
          s.otherIssueDescription,
          s.generalRequirement,
          s.ITPriorityId,
          s.locationId,
          s.ITClosingDate,
          s.status,
          s.KPIStatus,
          s.createdAt,
          cat.categoryName AS [category.categoryName],
          subCat.subCategoryName AS [subCategory.subCategoryName],
          issType.issueTypeName AS [issueType.issueTypeName],
          itEmp.employeeName AS [itResource.employeeName],
          reqEmp.employeeName AS [raisedByEmployee.employeeName],
          loc.locationName AS [location.locationName]
        FROM [${slaTable}] s WITH (NOLOCK)
        LEFT JOIN [${catTable}] cat WITH (NOLOCK) ON s.ticketTypeID = cat.id
        LEFT JOIN [${subCatTable}] subCat WITH (NOLOCK) ON s.ticketSubCategoryId = subCat.id
        LEFT JOIN [${issTypeTable}] issType WITH (NOLOCK) ON s.issueTypeId = issType.id
        LEFT JOIN [${empTable}] itEmp WITH (NOLOCK) ON s.ITResourceId = itEmp.id
        LEFT JOIN [${empTable}] reqEmp WITH (NOLOCK) ON s.raisedBy = reqEmp.id
        LEFT JOIN [${locTable}] loc WITH (NOLOCK) ON s.locationId = loc.id
        WHERE ${conditions.join(' AND ')}
        ORDER BY s.id DESC
        `,
        {
          replacements,
          type: SLAMaster.sequelize.QueryTypes.SELECT,
          nest: true,
        }
      );

      return res.status(200).json({
        success: true,
        message: 'SLA tickets exported successfully',
        data: rawRows,
      });
    }

    // Two-step paginated fetch (guarantees exact OFFSET/FETCH pagination in SQL Server)
    const searchIncludes = hasSearch
      ? [
          { model: TicketSubCategoryMaster, as: 'subCategory', attributes: [] },
          { model: TicketIssueTypeMaster, as: 'issueType', attributes: [] },
          { model: EmployeeMaster, as: 'itResource', attributes: [] },
          { model: EmployeeMaster, as: 'raisedByEmployee', attributes: [] },
          { model: LocationMaster, as: 'location', attributes: [] },
        ]
      : [];

    const { count, rows: idRows } = await SLAMaster.findAndCountAll({
      where: whereClause,
      attributes: ['id'],
      include: searchIncludes,
      order: [['id', 'DESC']],
      limit,
      offset,
      distinct: true,
      subQuery: false,
    });

    const pageIds = idRows.map((r) => r.id);

    const rows =
      pageIds.length === 0
        ? []
        : await SLAMaster.findAll({
            where: { id: { [Op.in]: pageIds } },
            include: [
              { model: TicketCategoryMaster, as: 'category', attributes: ['id', 'categoryName'] },
              { model: TicketSubCategoryMaster, as: 'subCategory', attributes: ['id', 'subCategoryName'] },
              { model: TicketIssueTypeMaster, as: 'issueType', attributes: ['id', 'issueTypeName'] },
              { model: EmployeeMaster, as: 'itResource', attributes: ['id', 'employeeName', 'employeeCode'] },
              { model: EmployeeMaster, as: 'raisedByEmployee', attributes: ['id', 'employeeName', 'employeeCode'] },
              { model: LocationMaster, as: 'location', attributes: ['id', 'locationName', 'locationCode', 'locationShortName'] },
              {
                model: TicketActivityLog,
                as: 'activityLogs',
                separate: true,
                order: [['CreatedAt', 'ASC']],
                include: [
                  {
                    model: EmployeeMaster,
                    as: 'actor',
                    attributes: ['id', 'employeeName', 'employeeCode'],
                  },
                ],
              },
            ],
            order: [['id', 'DESC']],
          });

    const totalPages = Math.ceil(count / limit);
        // Quick summary counts across the user's current queue scope
    const queueWhere = { isActive: true };
    if (employeeId && viewAll !== 'true') {
      const empIdNum = Number(employeeId);
      queueWhere[Op.or] = [{ raisedBy: empIdNum }, { ITResourceId: empIdNum }];
    }

   const [
      statusOpen,
      statusInProgress,
      statusResolved,
      statusClosed,
      statusConcern,
      kpiOpen,
      kpiOnTime,
      kpiDelayed,
    ] = await Promise.all([
      SLAMaster.count({ where: { ...queueWhere, status: 'Open' } }),
      SLAMaster.count({ where: { ...queueWhere, status: 'In Progress' } }),
      SLAMaster.count({ where: { ...queueWhere, status: 'Resolved' } }),
      SLAMaster.count({ where: { ...queueWhere, status: 'Closed' } }),
        SLAMaster.count({ where: { ...queueWhere, status: 'Concern' } }),
      SLAMaster.count({ where: { ...queueWhere, KPIStatus: 'Open' } }),
      SLAMaster.count({ where: { ...queueWhere, KPIStatus: 'On-time' } }),
      SLAMaster.count({ where: { ...queueWhere, KPIStatus: 'Delayed' } }),
    ]);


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
      summary: {
        ticketStatus: {
          open: statusOpen,
          inProgress: statusInProgress,
          resolved: statusResolved,
          closed: statusClosed,
          concern:statusConcern,
        },
        kpiStatus: {
          open: kpiOpen,
          onTime: kpiOnTime,
          delayed: kpiDelayed,
        },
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
exports.updateSLAMasterOLD = async (req, res) => {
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

// PUT /ASSETAPI/api/sla-masters/:id (Safe partial or full update)
// PUT /ASSETAPI/api/sla-masters/:id (Safe partial or full update + Activity Log)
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

    const body = req.body;
    const updates = {};

    // Only update fields that were actually included in req.body
    if (body.ticketTypeID !== undefined && body.ticketTypeID !== '') {
      updates.ticketTypeID = Number(body.ticketTypeID);
    }
    if (body.ticketSubCategoryId !== undefined) {
      updates.ticketSubCategoryId = toNullableInt(body.ticketSubCategoryId);
    }
    if (body.assetID !== undefined) {
      updates.assetID = toNullableStr(body.assetID);
    }
    if (body.issueTypeId !== undefined) {
      updates.issueTypeId = toNullableInt(body.issueTypeId);
    }
    if (body.otherIssueDescription !== undefined) {
      updates.otherIssueDescription = toNullableStr(body.otherIssueDescription);
    }
    if (body.locationId !== undefined) {
      updates.locationId = toNullableInt(body.locationId);
    }
    if (body.remark !== undefined) {
      updates.remark = toNullableStr(body.remark);
    }
    if (body.userPriorityId !== undefined) {
      updates.userPriorityId = toNullableInt(body.userPriorityId);
    }
    if (body.expectedClosingDate !== undefined) {
      updates.expectedClosingDate = toNullableStr(body.expectedClosingDate);
    }
    if (body.ITPriorityId !== undefined) {
      updates.ITPriorityId = toNullableInt(body.ITPriorityId);
    }
    if (body.ITClosingDate !== undefined) {
      updates.ITClosingDate = toNullableStr(body.ITClosingDate);
    }
    if (body.ITResourceId !== undefined) {
      updates.ITResourceId = toNullableInt(body.ITResourceId);
    }
    if (body.generalRequirement !== undefined) {
      updates.generalRequirement = toNullableStr(body.generalRequirement);
    }
    if (body.status !== undefined && body.status !== '') {
      updates.status = body.status;
    }
    if (body.ITResourceDescription !== undefined) {
      updates.ITResourceDescription = toNullableStr(body.ITResourceDescription);
    }
    if (body.ITHeadDescription !== undefined) {
      updates.ITHeadDescription = toNullableStr(body.ITHeadDescription);
    }
    if (body.KPIStatus !== undefined && body.KPIStatus !== '') {
      updates.KPIStatus = body.KPIStatus;
    }
    if (body.userDescription !== undefined) {
      updates.userDescription = toNullableStr(body.userDescription);
    }
    if (body.raiseConcern !== undefined) {
      updates.raiseConcern = toNullableStr(body.raiseConcern);
    }

    await record.update(updates);

    // Automatically record an activity log entry whenever a description/remark is submitted
    const actorId = toNullableInt(body.actionBy);
    const logRole = body.actionRole || 'System';
    let logText = null;

    if (body.ITResourceDescription && body.ITResourceDescription.trim() !== '') {
      logText = body.ITResourceDescription.trim();
    } else if (body.ITHeadDescription && body.ITHeadDescription.trim() !== '') {
      logText = body.ITHeadDescription.trim();
    } else if (body.raiseConcern && body.raiseConcern.trim() !== '') {
      logText = body.raiseConcern.trim();
    } else if (body.userDescription && body.userDescription.trim() !== '') {
      logText = body.userDescription.trim();
    }

    if (logText) {
      await TicketActivityLog.create({
        ticketId: record.id,
        actionBy: actorId,
        actionRole: logRole,
        statusSnapshot: record.status,
        kpiSnapshot: record.KPIStatus,
        remarks: logText,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'SLA ticket updated successfully',
      data: record,
    });
  } catch (error) {
    console.error('Error updating SLA Master:', error);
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
    const { deleteRemark } = req.body;

    if (!deleteRemark || !deleteRemark.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Deletion remark is required',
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
      deleteRemark: deleteRemark.trim(),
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


// GET /ASSETAPI/api/sla-dashboard
exports.getSLADashboard = async (req, res) => {
  try {
    const baseWhere = { isActive: true };

    // 1. Overall KPI & Status Counts
    const [
      totalTickets,
      kpiOpen,
      kpiOnTime,
      kpiDelayed,
      statusOpen,
      statusInProgress,
      statusResolved,
      statusClosed,
      concernCount,
    ] = await Promise.all([
      SLAMaster.count({ where: baseWhere }),
      SLAMaster.count({ where: { ...baseWhere, KPIStatus: 'Open' } }),
      SLAMaster.count({ where: { ...baseWhere, KPIStatus: 'On-time' } }),
      SLAMaster.count({ where: { ...baseWhere, KPIStatus: 'Delayed' } }),
      SLAMaster.count({ where: { ...baseWhere, status: 'Open' } }),
      SLAMaster.count({ where: { ...baseWhere, status: 'In Progress' } }),
      SLAMaster.count({ where: { ...baseWhere, status: 'Resolved' } }),
      SLAMaster.count({ where: { ...baseWhere, status: 'Closed' } }),
      SLAMaster.count({
        where: {
          ...baseWhere,
          raiseConcern: { [Op.and]: [{ [Op.ne]: null }, { [Op.ne]: '' }] },
        },
      }),
    ]);

    // Calculate SLA Compliance % among evaluated tickets (On-time vs Delayed)
    const evaluatedCount = kpiOnTime + kpiDelayed;
    const slaComplianceRate =
      evaluatedCount > 0 ? Math.round((kpiOnTime / evaluatedCount) * 100) : 100;

    // 2. Category Breakdown (Hardware, Software, General)
    const categoryRaw = await SLAMaster.findAll({
      where: baseWhere,
      attributes: [
        'ticketTypeID',
        [sequelize.fn('COUNT', sequelize.col('SLAMaster.id')), 'count'],
      ],
      include: [
        {
          model: TicketCategoryMaster,
          as: 'category',
          attributes: ['categoryName'],
        },
      ],
      group: ['SLAMaster.ticketTypeID', 'category.id', 'category.categoryName'],
      raw: true,
    });

    const categoryBreakdown = categoryRaw.map((row) => ({
      categoryId: row.ticketTypeID,
      categoryName: row['category.categoryName'] || 'Other',
      count: Number(row.count),
    }));

    // 3. IT Engineer Workload Breakdown
    const workloadRaw = await SLAMaster.findAll({
      where: { ...baseWhere, ITResourceId: { [Op.ne]: null } },
      attributes: [
        'ITResourceId',
        [sequelize.fn('COUNT', sequelize.col('SLAMaster.id')), 'totalAssigned'],
        [
          sequelize.fn(
            'SUM',
            sequelize.literal("CASE WHEN status IN ('Open', 'In Progress') THEN 1 ELSE 0 END")
          ),
          'activeCount',
        ],
        [
          sequelize.fn(
            'SUM',
            sequelize.literal("CASE WHEN status IN ('Resolved', 'Closed') THEN 1 ELSE 0 END")
          ),
          'completedCount',
        ],
        [
          sequelize.fn(
            'SUM',
            sequelize.literal("CASE WHEN KPIStatus = 'Delayed' THEN 1 ELSE 0 END")
          ),
          'delayedCount',
        ],
      ],
      include: [
        {
          model: EmployeeMaster,
          as: 'itResource',
          attributes: ['employeeName', 'employeeCode'],
        },
      ],
      group: [
        'SLAMaster.ITResourceId',
        'itResource.id',
        'itResource.employeeName',
        'itResource.employeeCode',
      ],
      order: [[sequelize.literal('totalAssigned'), 'DESC']],
      raw: true,
    });

    const engineerWorkload = workloadRaw.map((row) => ({
      employeeId: row.ITResourceId,
      employeeName: row['itResource.employeeName'] || 'Unassigned',
      employeeCode: row['itResource.employeeCode'] || '',
      totalAssigned: Number(row.totalAssigned || 0),
      activeCount: Number(row.activeCount || 0),
      completedCount: Number(row.completedCount || 0),
      delayedCount: Number(row.delayedCount || 0),
    }));

    return res.status(200).json({
      success: true,
      data: {
        kpi: {
          total: totalTickets,
          open: kpiOpen,
          onTime: kpiOnTime,
          delayed: kpiDelayed,
          slaComplianceRate,
        },
        statusBreakdown: [
          { label: 'Open', count: statusOpen, color: 'bg-blue-500' },
          { label: 'In Progress', count: statusInProgress, color: 'bg-amber-500' },
          { label: 'Resolved', count: statusResolved, color: 'bg-emerald-500' },
          { label: 'Closed', count: statusClosed, color: 'bg-gray-500' },
          { label: 'Raise Concern', count: concernCount, color: 'bg-red-500' },
        ],
        categoryBreakdown,
        engineerWorkload,
      },
    });
  } catch (error) {
    console.error('Error fetching SLA Dashboard:', error);
    return res.status(500).json({
      success: false,
      message: 'Failed to load SLA dashboard metrics',
      error: error.message,
    });
  }
};


