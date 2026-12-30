const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const {getAllEmployees,getEmployeesForDropdown, getEmployeeById,getEmployeeByIdNew, getEmployeeByCode, getEmployeesByLocation, getEmployeesByDepartment, getEmployeesByDesignation, createEmployee, updateEmployee, deleteEmployee, bulkDeleteEmployees} = employeeController;

// GET routes
router.get('/dropdown', getEmployeesForDropdown);
router.get('/', getAllEmployees);
router.get('/code/:id', employeeController.getEmployeeByIdNew);
router.get('/:id', getEmployeeById);


router.get('/code/:code', getEmployeeByCode);

router.get('/location/:locationId', getEmployeesByLocation);
router.get('/department/:departmentId', getEmployeesByDepartment);
router.get('/designation/:designationId', getEmployeesByDesignation);

// POST routes
router.post('/', createEmployee);
router.post('/bulk-delete',bulkDeleteEmployees);

// PUT routes
router.put('/:id', updateEmployee);

// DELETE routes
router.delete('/:id', deleteEmployee);

module.exports = router;