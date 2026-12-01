// controllers/ticketController.js
const {
  AssetMaster,
  AssetType,
  DepartmentMaster,
  EmployeeMaster,
  LocationMaster,
  Ticket,
} = require('../models');
const config = require('../config/issueConfig');
const { Op } = require('sequelize');
const crypto = require('crypto');

exports.getConfig = async (req, res) => {
  try {
    const allEmployeeNames = Object.values(config.ISSUE_TYPES)
      .flatMap(t => t.dbAssigneesToFetch);

    const employees = await EmployeeMaster.findAll({
      where: { employeeName: { [Op.in]: allEmployeeNames } },
      attributes: ['id', 'employeeName']
    });

    const issueTypes = await Promise.all(Object.entries(config.ISSUE_TYPES).map(async ([key, t]) => {
      let subtypes = t.hardcodedAssetTypes || [];

      if (t.dbAssetTypesToFetch) {
        const dbAssetTypes = await AssetType.findAll({
          where: { assetTypeName: { [Op.in]: t.dbAssetTypesToFetch }, isActive: true },
          attributes: ['assetTypeName']
        });
        subtypes = dbAssetTypes.map(a => a.assetTypeName);
      }

      const assignees = t.dbAssigneesToFetch.map(name => {
        const emp = employees.find(e => e.employeeName === name);
        return emp ? { id: emp.id, name: emp.employeeName } : null;
      }).filter(Boolean);

      return {
        value: key,
        label: t.label,
        subtypes: subtypes,
        assignees: assignees
      };
    }));

    res.json({ issueTypes });
  } catch (error) {
    console.error('Error fetching ticket configuration:', error);
    res.status(500).json({ message: 'Unable to load ticket options.' });
  }
};

exports.searchAssets = async (req, res) => {
  const search = String(req.query.q || '').trim();
  if (search.length < 2) {
    return res.json([]);
  }

  try {
    const assets = await AssetMaster.findAll({
      where: {
        isActive: true,
        [Op.or]: [
          { assetID: { [Op.like]: `%${search}%` } },
          { serialNumber: { [Op.like]: `%${search}%` } },
        ],
      },
      attributes: ['id', 'assetID', 'brand', 'model'],
      limit: 20,
      order: [['assetID', 'ASC']],
    });

    res.json(assets);
  } catch (error) {
    console.error('Error searching ticket assets:', error);
    res.status(500).json({ message: 'Unable to search assets.' });
  }
};

exports.createTicket = async (req, res) => {
  const {
    issueType,
    assetType,
    assetId,
    issueProblem,
    otherDescription,
    additionalRemarks,
    assignedToEmployeeId,
  } = req.body;

  const issueConfig = config.ISSUE_TYPES[issueType];
  if (!issueConfig || !assignedToEmployeeId || !req.user?.id || !assetType) {
    return res.status(400).json({ message: 'Issue type, asset type, and assignee are required.' });
  }
  const allowedAssetTypes = issueConfig.hardcodedAssetTypes || issueConfig.dbAssetTypesToFetch || [];
  if (!allowedAssetTypes.includes(assetType)) {
    return res.status(400).json({ message: 'The selected asset type is not valid for this issue type.' });
  }

  try {
    const [requester, assignee] = await Promise.all([
      EmployeeMaster.findByPk(req.user.id),
      EmployeeMaster.findByPk(assignedToEmployeeId),
    ]);

    if (!requester || !assignee) {
      return res.status(400).json({ message: 'Requester or assignee was not found.' });
    }
    if (!issueConfig.dbAssigneesToFetch.includes(assignee.employeeName)) {
      return res.status(400).json({ message: 'The selected assignee is not valid for this issue type.' });
    }

    const ticket = await Ticket.create({
      ticketNumber: `TKT-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      issueType,
      assetType: assetType || null,
      assetId: assetId || null,
      issueProblem: issueProblem || null,
      otherDescription: otherDescription || null,
      additionalRemarks: additionalRemarks || null,
      status: 'ASSIGNED',
      raisedByEmployeeId: requester.id,
      assignedToEmployeeId: assignee.id,
      departmentId: requester.departmentId,
      locationId: requester.locationId,
    });

    res.status(201).json(ticket);
  } catch (error) {
    console.error('Error creating ticket:', error);
    res.status(500).json({ message: 'Unable to create ticket.' });
  }
};

exports.getTickets = async (req, res) => {
  try {
    const tickets = await Ticket.findAll({
      where: { isActive: true },
      include: [
        { model: EmployeeMaster, as: 'Requester', attributes: ['id', 'employeeName'] },
        { model: EmployeeMaster, as: 'Assignee', attributes: ['id', 'employeeName'] },
        { model: DepartmentMaster, as: 'Department', attributes: ['id', 'deptName'] },
        { model: LocationMaster, as: 'Location', attributes: ['id', 'locationName'] },
      ],
      order: [['createdAt', 'DESC']],
    });

    res.json(tickets);
  } catch (error) {
    console.error('Error fetching tickets:', error);
    res.status(500).json({ message: 'Unable to load tickets.' });
  }
};