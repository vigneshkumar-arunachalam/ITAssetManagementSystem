'use strict';
const bcrypt = require('bcryptjs');

module.exports = {
  async up (queryInterface, Sequelize) {
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('Vigneshkumar@55', salt);

    // This looks for any valid employee ID in your existing master table to link with
    const [employees] = await queryInterface.sequelize.query(
      'SELECT TOP (1) [id] FROM [EmployeeMasters];'
    );

    if (!employees || employees.length === 0) {
      throw new Error("Please add at least one employee to EmployeeMasters before seeding.");
    }

    return queryInterface.bulkInsert('UserLogins', [{
      username: 'Vigneshkumar',
      passwordHash: hashedPassword,
      role: 'Admin',
      employeeId: employees[0].id, // Links to your existing employee data dynamically
      createdAt: new Date(),
      updatedAt: new Date()
    }], {});
  },

  async down (queryInterface, Sequelize) {
    return queryInterface.bulkDelete('UserLogins', { username: 'Vigneshkumar' }, {});
  }
};
