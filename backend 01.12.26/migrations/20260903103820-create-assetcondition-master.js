'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('AssetconditionMasters', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      assetconditionName: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      assetconditionCode: {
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

    await queryInterface.addIndex('AssetconditionMasters', ['assetconditionCode'], {
      unique: true,
      name: 'unique_assetcondition_code'
    });
  },

  async down(queryInterface, Sequelize) {
    // Drop foreign key constraint from AssetMasters
    try {
      await queryInterface.sequelize.query(`
        IF EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'fk_asset_assetcondition')
          ALTER TABLE AssetMasters DROP CONSTRAINT fk_asset_assetcondition
      `);
      console.log('✅ Dropped foreign key: fk_asset_assetcondition');
    } catch (error) {
      console.log('⚠️ Could not drop foreign key:', error.message);
    }

    await queryInterface.dropTable('AssetconditionMasters');
    console.log('✅ AssetconditionMasters table dropped');
  }
};