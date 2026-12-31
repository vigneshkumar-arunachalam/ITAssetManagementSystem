const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { EmployeeMaster } = require('../models');
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key';
const crypto = require('crypto');
const { sendPasswordResetOtpEmail } = require('../utils/mailer');
const otpStore = new Map();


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

// 1. Send 6-digit OTP to registered email
router.post('/forgot-password/send-otp', async (req, res) => {
    try {
        const username = String(req.body.username || '').trim();
        if (!username) {
            return res.status(400).json({ success: false, message: 'Username or Employee Code is required.' });
        }

        const employees = await EmployeeMaster.unscoped().findAll({ where: { username } });
        if (!employees.length) {
            return res.status(404).json({ success: false, message: 'Employee account not found.' });
        }
        if (employees.length > 1) {
            return res.status(409).json({ success: false, message: 'Multiple accounts match this username. Contact IT.' });
        }

        const employee = employees[0];
        if (!employee.email || !employee.email.trim()) {
            return res.status(400).json({
                success: false,
                message: 'No official email registered for this account. Please contact IT Helpdesk to reset your password.',
            });
        }

        const cleanEmail = employee.email.trim();
        const otp = String(crypto.randomInt(100000, 999999));
        otpStore.set(username, {
            otp,
            expiresAt: Date.now() + 10 * 60 * 1000, // 10 mins
            attempts: 0,
        });

        await sendPasswordResetOtpEmail({
            employeeName: employee.employeeName || username,
            employeeCode: employee.employeeCode || username,
            email: cleanEmail,
            otp,
        });

        const [mailUser, mailDomain] = cleanEmail.split('@');
        const maskedEmail = mailDomain ? `${mailUser.slice(0, 2)}***@${mailDomain}` : cleanEmail;

        return res.status(200).json({
            success: true,
            message: `6-digit OTP sent to ${maskedEmail}`,
        });
    } catch (error) {
        console.error('💥 Forgot Password Send OTP Error:', error);
        return res.status(500).json({ success: false, message: 'Failed to send OTP email. Please try again.' });
    }
});

// 2. Verify OTP and Save New Password
router.post('/forgot-password/reset', async (req, res) => {
    try {
        const username = String(req.body.username || '').trim();
        const otp = String(req.body.otp || '').trim();
        const newPassword = String(req.body.newPassword || '').trim();

        if (!username || !otp || !newPassword) {
            return res.status(400).json({ success: false, message: 'Username, OTP, and New Password are required.' });
        }
        if (newPassword.length < 6) {
            return res.status(400).json({ success: false, message: 'New password must be at least 6 characters.' });
        }

        const record = otpStore.get(username);
        if (!record) {
            return res.status(400).json({ success: false, message: 'No active OTP found. Please request a new OTP.' });
        }
        if (Date.now() > record.expiresAt) {
            otpStore.delete(username);
            return res.status(400).json({ success: false, message: 'OTP expired. Please request a new OTP.' });
        }
        if (record.otp !== otp) {
            record.attempts += 1;
            if (record.attempts >= 5) otpStore.delete(username);
            return res.status(400).json({ success: false, message: 'Invalid OTP. Please check your email.' });
        }

        const employees = await EmployeeMaster.unscoped().findAll({ where: { username } });
        if (employees.length !== 1) {
            return res.status(404).json({ success: false, message: 'Employee account not found.' });
        }

        const hashedNewPassword = await bcrypt.hash(newPassword, 10);
        await employees[0].update({ passwordHash: hashedNewPassword });
        otpStore.delete(username);

        return res.status(200).json({
            success: true,
            message: 'Password reset successfully! Please sign in with your new password.',
        });
    } catch (error) {
        console.error('💥 Forgot Password Reset Error:', error);
        return res.status(500).json({ success: false, message: 'Internal server error' });
    }
});



module.exports = router;
