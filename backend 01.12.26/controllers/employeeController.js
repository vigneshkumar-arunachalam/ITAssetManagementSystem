const { EmployeeMaster, LocationMaster, DepartmentMaster, DesignationMaster } = require('../models');
const { Op } = require('sequelize');
const bcrypt = require('bcryptjs');

// Get all employees with pagination and search
exports.getAllEmployees = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;
    const offset = (page - 1) * limit;

    const whereClause = search ? {
      [Op.or]: [
        { employeeName: { [Op.like]: `%${search}%` } },
        { employeeCode: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } }
      ]
    } : {};

    const { count, rows } = await EmployeeMaster.findAndCountAll({
      where: whereClause,
      include: [
        { model: LocationMaster, as: 'location' },
        { model: DepartmentMaster, as: 'department' },
        { model: DesignationMaster, as: 'designation' }
      ],
      limit: parseInt(limit),
      offset: parseInt(offset),
      order: [['employeeCode', 'desc']]
    });

    res.json({
      success: true,
      data: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        limit: parseInt(limit),
        totalPages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Error in getAllEmployees:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching employees',
      error: error.message
    });
  }
};

// Get all employees for dropdown (simplified)
exports.getEmployeesForDropdown = async (req, res) => {
    try {
        const employees = await EmployeeMaster.findAll({
            attributes: ['employeeCode', 'employeeName'],
            order: [['employeeName', 'ASC']]
        });
        
        res.json({
            success: true,
            data: employees
        });
    } catch (error) {
        console.error('Error fetching employees for dropdown:', error);
        res.status(500).json({
            success: false,
            message: 'Error fetching employees',
            error: error.message
        });
    }
};

// Get employee by ID
exports.getEmployeeById = async (req, res) => {
  try {
    const { id } = req.params;
    const employee = await EmployeeMaster.findByPk(id, {
      include: [
        { model: LocationMaster, as: 'location' },
        { model: DepartmentMaster, as: 'department' },
        { model: DesignationMaster, as: 'designation' }
      ]
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    res.json({
      success: true,
      data: employee
    });
  } catch (error) {
    console.error('Error in getEmployeeById:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching employee',
      error: error.message
    });
  }
};

// Get employee by ID new 26.12.26 or Employee Code
exports.getEmployeeByIdNew = async (req, res) => {
  try {
    const { id } = req.params;
    const isNumericId = /^\d+$/.test(id) && !id.startsWith('0');

    const employee = await EmployeeMaster.findOne({
      where: isNumericId
        ? { [Op.or]: [{ id: Number(id) }, { employeeCode: id }] }
        : { employeeCode: id },
      include: [
        { model: LocationMaster, as: 'location' },
        { model: DepartmentMaster, as: 'department' },
        { model: DesignationMaster, as: 'designation' },
      ],
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found',
      });
    }

    res.json({
      success: true,
      data: employee,
    });
  } catch (error) {
    console.error('Error in getEmployeeById:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching employee',
      error: error.message,
    });
  }
};


// Get employee by code
exports.getEmployeeByCode = async (req, res) => {
  try {
    const { code } = req.params;
    const employee = await EmployeeMaster.findOne({
      where: { employeeCode: code },
      include: [
        { model: LocationMaster, as: 'location' },
        { model: DepartmentMaster, as: 'department' },
        { model: DesignationMaster, as: 'designation' }
      ]
    });

    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    res.json({
      success: true,
      data: employee
    });
  } catch (error) {
    console.error('Error in getEmployeeByCode:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching employee',
      error: error.message
    });
  }
};

// Create new employee
exports.createEmployee = async (req, res) => {
  try {
    const {
      employeeName,
      employeeCode,
      email,
      locationId,
      departmentId,
      designationId,
      role = 'Employee',
      username,
      password
    } = req.body;

    // Validate required fields
    if (!employeeName || !employeeCode || !email || !locationId || !departmentId || !designationId || !username || !password) {
      return res.status(400).json({
        success: false,
        message: 'All fields are required: employeeName, employeeCode, email, locationId, departmentId, designationId, role, username, password'
      });
    }

    if (typeof username !== 'string' || typeof password !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Username and password must be strings'
      });
    }

    const normalizedUsername = username.trim();
    if (!normalizedUsername || !['Admin', 'Employee'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'A valid username and role (Admin or Employee) are required'
      });
    }

    // Check if employee code already exists
    const existingCode = await EmployeeMaster.findOne({
      where: { employeeCode }
    });
    if (existingCode) {
      return res.status(400).json({
        success: false,
        message: `Employee code '${employeeCode}' already exists`
      });
    }

    // Check if location exists
    const location = await LocationMaster.findByPk(locationId);
    if (!location) {
      return res.status(400).json({
        success: false,
        message: `Location with ID ${locationId} not found`
      });
    }

    // Check if department exists
    const department = await DepartmentMaster.findByPk(departmentId);
    if (!department) {
      return res.status(400).json({
        success: false,
        message: `Department with ID ${departmentId} not found`
      });
    }

    // Check if designation exists
    const designation = await DesignationMaster.findByPk(designationId);
    if (!designation) {
      return res.status(400).json({
        success: false,
        message: `Designation with ID ${designationId} not found`
      });
    }

    // Create employee
    const employee = await EmployeeMaster.create({
      employeeName,
      employeeCode,
      email,
      locationId,
      departmentId,
      designationId,
      role,
      username: normalizedUsername,
      passwordHash: await bcrypt.hash(password, 10)
    });

    // Fetch created employee with relationships
    const createdEmployee = await EmployeeMaster.findByPk(employee.id, {
      include: [
        { model: LocationMaster, as: 'location' },
        { model: DepartmentMaster, as: 'department' },
        { model: DesignationMaster, as: 'designation' }
      ]
    });

    res.status(201).json({
      success: true,
      message: 'Employee created successfully',
      data: createdEmployee
    });
  } catch (error) {
    console.error('Error in createEmployee:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating employee',
      error: error.message
    });
  }
};

// Update employee
exports.updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      employeeName,
      employeeCode,
      email,
      locationId,
      departmentId,
      designationId,
      role,
      username,
      password
    } = req.body;

    // Find employee
    const employee = await EmployeeMaster.findByPk(id);
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    if (role !== undefined && !['Admin', 'Employee'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role must be Admin or Employee'
      });
    }

    if (username !== undefined && typeof username !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Username must be a string'
      });
    }

    if (password !== undefined && typeof password !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Password must be a string'
      });
    }

    const normalizedUsername = username === undefined ? undefined : username.trim();
    if (normalizedUsername !== undefined && !normalizedUsername) {
      return res.status(400).json({
        success: false,
        message: 'Username is required'
      });
    }

    // Check if new employee code conflicts (if changed)
    if (employeeCode && employeeCode !== employee.employeeCode) {
      const existingCode = await EmployeeMaster.findOne({
        where: { employeeCode }
      });
      if (existingCode) {
        return res.status(400).json({
          success: false,
          message: `Employee code '${employeeCode}' already exists`
        });
      }
    }

    // Check if location exists (if provided)
    if (locationId) {
      const location = await LocationMaster.findByPk(locationId);
      if (!location) {
        return res.status(400).json({
          success: false,
          message: `Location with ID ${locationId} not found`
        });
      }
    }

    // Check if department exists (if provided)
    if (departmentId) {
      const department = await DepartmentMaster.findByPk(departmentId);
      if (!department) {
        return res.status(400).json({
          success: false,
          message: `Department with ID ${departmentId} not found`
        });
      }
    }

    // Check if designation exists (if provided)
    if (designationId) {
      const designation = await DesignationMaster.findByPk(designationId);
      if (!designation) {
        return res.status(400).json({
          success: false,
          message: `Designation with ID ${designationId} not found`
        });
      }
    }

    // Update employee
    await employee.update({
      employeeName: employeeName || employee.employeeName,
      employeeCode: employeeCode || employee.employeeCode,
      email: email || employee.email,
      locationId: locationId || employee.locationId,
      departmentId: departmentId || employee.departmentId,
      designationId: designationId || employee.designationId,
      role: role || employee.role,
      username: normalizedUsername || employee.username,
      ...(password ? { passwordHash: await bcrypt.hash(password, 10) } : {})
    });

    // Fetch updated employee with relationships
    const updatedEmployee = await EmployeeMaster.findByPk(id, {
      include: [
        { model: LocationMaster, as: 'location' },
        { model: DepartmentMaster, as: 'department' },
        { model: DesignationMaster, as: 'designation' }
      ]
    });

    res.json({
      success: true,
      message: 'Employee updated successfully',
      data: updatedEmployee
    });
  } catch (error) {
    console.error('Error in updateEmployee:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating employee',
      error: error.message
    });
  }
};

// Delete employee
exports.deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;

    // Find employee
    const employee = await EmployeeMaster.findByPk(id);
    if (!employee) {
      return res.status(404).json({
        success: false,
        message: 'Employee not found'
      });
    }

    // Delete employee
    await employee.destroy();

    res.json({
      success: true,
      message: 'Employee deleted successfully',
      data: {
        id: employee.id,
        employeeName: employee.employeeName,
        employeeCode: employee.employeeCode
      }
    });
  } catch (error) {
    console.error('Error in deleteEmployee:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting employee',
      error: error.message
    });
  }
};

// Bulk delete employees
exports.bulkDeleteEmployees = async (req, res) => {
  try {
    const { ids } = req.body;

    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an array of employee IDs to delete'
      });
    }

    const deleted = await EmployeeMaster.destroy({
      where: {
        id: ids
      }
    });

    res.json({
      success: true,
      message: `${deleted} employees deleted successfully`,
      data: { deletedCount: deleted }
    });
  } catch (error) {
    console.error('Error in bulkDeleteEmployees:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting employees',
      error: error.message
    });
  }
};

// Get employees by location
exports.getEmployeesByLocation = async (req, res) => {
  try {
    const { locationId } = req.params;
    
    const employees = await EmployeeMaster.findAll({
      where: { locationId },
      include: [
        { model: LocationMaster, as: 'location' },
        { model: DepartmentMaster, as: 'department' },
        { model: DesignationMaster, as: 'designation' }
      ],
      order: [['employeeName', 'ASC']]
    });

    res.json({
      success: true,
      count: employees.length,
      data: employees
    });
  } catch (error) {
    console.error('Error in getEmployeesByLocation:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching employees by location',
      error: error.message
    });
  }
};

// Get employees by department
exports.getEmployeesByDepartment = async (req, res) => {
  try {
    const { departmentId } = req.params;
    
    const employees = await EmployeeMaster.findAll({
      where: { departmentId },
      include: [
        { model: LocationMaster, as: 'location' },
        { model: DepartmentMaster, as: 'department' },
        { model: DesignationMaster, as: 'designation' }
      ],
      order: [['employeeName', 'ASC']]
    });

    res.json({
      success: true,
      count: employees.length,
      data: employees
    });
  } catch (error) {
    console.error('Error in getEmployeesByDepartment:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching employees by department',
      error: error.message
    });
  }
};

// Get employees by designation
exports.getEmployeesByDesignation = async (req, res) => {
  try {
    const { designationId } = req.params;
    
    const employees = await EmployeeMaster.findAll({
      where: { designationId },
      include: [
        { model: LocationMaster, as: 'location' },
        { model: DepartmentMaster, as: 'department' },
        { model: DesignationMaster, as: 'designation' }
      ],
      order: [['employeeName', 'ASC']]
    });

    res.json({
      success: true,
      count: employees.length,
      data: employees
    });
  } catch (error) {
    console.error('Error in getEmployeesByDesignation:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching employees by designation',
      error: error.message
    });
  }
};
