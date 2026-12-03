const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { EmployeeMaster } = require('../models');
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key';

router.post('/login', async (req, res) => {
    const { username, password } = req.body;

    try {
        if (typeof username !== 'string' || typeof password !== 'string') {
            return res.status(400).json({ success: false, message: 'Username and password are required' });
        }

        const employees = await EmployeeMaster.unscoped().findAll({
            where: { username: username.trim() }
        });

        if (!employees.length) {
            return res.status(401).json({ success: false, message: 'Invalid username or password' });
        }

        const matchingEmployees = [];
        for (const employee of employees) {
            const passwordHash = employee.passwordHash;
            if (passwordHash && await bcrypt.compare(password, passwordHash)) {
                matchingEmployees.push({ employee });
                continue;
            }

            const cleanEmail = employee.email ? employee.email.trim().toLowerCase() : "";
            const cleanCode = employee.employeeCode ? employee.employeeCode.toString().replace(/\s+/g, '') : "";
            const expectedDefaultPassword = `${cleanEmail}@${cleanCode}`;

            if (password.trim() === expectedDefaultPassword) {
                matchingEmployees.push({ employee, expectedDefaultPassword });
            }
        }

        if (matchingEmployees.length !== 1) {
            if (matchingEmployees.length > 1) {
                return res.status(409).json({ success: false, message: 'Username and password match multiple accounts' });
            }
            return res.status(401).json({ success: false, message: 'Invalid username or password' });
        }

        const { employee, expectedDefaultPassword } = matchingEmployees[0];
        if (expectedDefaultPassword) {
            const freshHash = await bcrypt.hash(expectedDefaultPassword, 10);
            await employee.update({ passwordHash: freshHash });
        }

        const userRole = employee.role ? employee.role.trim() : 'Employee';
        const displayName = employee.employeeName ? employee.employeeName.trim() : username;
const displayEmployeeID = employee.id ? employee.id.toString().trim() : null;
const displayEmployeeCode = employee.employeeCode ? employee.employeeCode.toString().trim() : null;
        const token = jwt.sign({ id: employee.id, role: userRole }, JWT_SECRET, { expiresIn: '8h' });

        return res.status(200).json({
            success: true,
            token,
            name: displayName,
            employeeID: displayEmployeeID,
            employeeCode: displayEmployeeCode,
            role: userRole
        });

    } catch (error) {
        console.error("💥 Loop crashed with exception:", error);
        return res.status(500).json({ success: false, message: "Internal server error" });
    }
});

// Append this route to your existing routes/auth.js file, right above module.exports = router;

router.post('/change-password', async (req, res) => {
    const { username, currentPassword, newPassword } = req.body;

    try {
        if (typeof username !== 'string' || typeof currentPassword !== 'string' || typeof newPassword !== 'string') {
            return res.status(400).json({ success: false, message: 'Username and passwords are required' });
        }

        const employees = await EmployeeMaster.unscoped().findAll({
            where: { username: username.trim() }
        });

        if (!employees.length) {
            return res.status(404).json({ success: false, message: 'Employee profile not found' });
        }

        const matchingEmployees = [];
        for (const employee of employees) {
            if (employee.passwordHash && await bcrypt.compare(currentPassword, employee.passwordHash)) {
                matchingEmployees.push(employee);
            }
        }

        if (!matchingEmployees.length) {
            return res.status(400).json({ success: false, message: 'Your current password choice is incorrect' });
        }
        if (matchingEmployees.length > 1) {
            return res.status(409).json({ success: false, message: 'Username and current password match multiple accounts' });
        }

        const employee = matchingEmployees[0];
        const hashedNewPassword = await bcrypt.hash(newPassword, 10);

        await employee.update({ passwordHash: hashedNewPassword });

        return res.status(200).json({ 
            success: true, 
            message: 'Your password has been changed successfully!' 
        });

    } catch (error) {
        console.error("💥 Change Password Operation Error:", error);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
});


module.exports = router;
