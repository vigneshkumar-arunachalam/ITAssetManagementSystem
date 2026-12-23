'use strict';
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('Tickets', {
      id: { allowNull: false, autoIncrement: true, primaryKey: true, type: Sequelize.INTEGER },
      ticketNumber: { type: Sequelize.STRING(30), allowNull: false, unique: true },
      issueType: { type: Sequelize.STRING(30), allowNull: false },
      assetType: { type: Sequelize.STRING(50) },
      assetId: { type: Sequelize.STRING(50) },
      issueProblem: { type: Sequelize.STRING(100) },
      otherDescription: { type: Sequelize.TEXT },
      additionalRemarks: { type: Sequelize.TEXT },
      status: { type: Sequelize.STRING(30), allowNull: false, defaultValue: 'ASSIGNED' },
      
      // FIX IS HERE 👇
      raisedByEmployeeId: { 
        type: Sequelize.INTEGER, 
        allowNull: false,
        references: { model: 'EmployeeMasters', key: 'id' }, 
        onUpdate: 'CASCADE', 
        onDelete: 'NO ACTION' // Changed from RESTRICT to NO ACTION
      },
      
      assignedToEmployeeId: { 
        type: Sequelize.INTEGER,
        references: { model: 'EmployeeMasters', key: 'id' },
        onUpdate: 'CASCADE', 
        onDelete: 'SET NULL'
      },
      
      departmentId: { 
        type: Sequelize.INTEGER,
        references: { model: 'DepartmentMasters', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      
      locationId: { 
        type: Sequelize.INTEGER,
        references: { model: 'LocationMasters', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      
      isActive: { type: Sequelize.BOOLEAN, defaultValue: true },
      createdAt: { allowNull: false, type: Sequelize.DATE },
      updatedAt: { allowNull: false, type: Sequelize.DATE }
    });
  },
  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('Tickets');
  }
};