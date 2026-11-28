'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('AssetTransfers', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      assetId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'AssetMasters',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'

      },
      assetName: {
        type: Sequelize.STRING(200),  
        allowNull: true
      },
      transferDate: {
        type: Sequelize.DATEONLY,
        allowNull: false
      },
      transferType: {
        type: Sequelize.STRING(50),
        allowNull: false,
        defaultValue: 'Transfer'
      },
      sourceDepartmentId: {
        type: Sequelize.INTEGER,
          allowNull: true
      },
      newDepartmentId: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      newEmployeeCode: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      newLocationId: {
        type: Sequelize.INTEGER,
          allowNull: true
      },
      assetConditionId: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      remarks: {
        type: Sequelize.TEXT,
          allowNull: true
      },
      status: {
        type: Sequelize.STRING(30),
        allowNull: false,
        defaultValue: 'Completed'
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('GETDATE()')
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
         defaultValue: Sequelize.literal('GETDATE()')
      }
    });
    await queryInterface.addIndex('AssetTransfers', ['assetId']);
    await queryInterface.addIndex('AssetTransfers', ['transferDate']);
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('AssetTransfers');
  }
};