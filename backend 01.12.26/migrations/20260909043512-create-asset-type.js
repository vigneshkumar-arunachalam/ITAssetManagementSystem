'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('AssetTypes', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      assetTypeName: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      assetTypeShortName: {
        type: Sequelize.STRING(20),
        allowNull: false
      },
      assetTypeCode: {
        type: Sequelize.STRING(20),
        allowNull: false
      },
      isActive: {
        type: Sequelize.BOOLEAN,
        defaultValue: true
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
    await queryInterface.addIndex('AssetTypes', ['assetTypeCode'], {
      unique: true,
      name: 'unique_asset_type_code'
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('AssetTypes');
  },
  
};