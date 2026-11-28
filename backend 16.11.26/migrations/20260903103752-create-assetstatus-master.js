'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('AssetstatusMasters', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      assetstatusName: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      assetstatusCode: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true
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

    await queryInterface.addIndex('AssetstatusMasters', ['assetstatusCode'], {
      unique: true,
      name: 'unique_assetstatus_code'
    });
  },

  async down(queryInterface, Sequelize) {
    // Drop foreign key constraint from AssetMasters
    try {
      await queryInterface.sequelize.query(`
        IF EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'fk_asset_assetstatus')
          ALTER TABLE AssetMasters DROP CONSTRAINT fk_asset_assetstatus
      `);
      console.log('✅ Dropped foreign key: fk_asset_assetstatus');
    } catch (error) {
      console.log('⚠️ Could not drop foreign key:', error.message);
    }

    await queryInterface.dropTable('AssetstatusMasters');
    console.log('✅ AssetstatusMasters table dropped');
  }
};