'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('WarrantystatusMasters', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      warrantystatusName: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      warrantystatusCode: {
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

    await queryInterface.addIndex('WarrantystatusMasters', ['warrantystatusCode'], {
      unique: true,
      name: 'unique_warrantystatus_code'
    });
  },

  async down(queryInterface, Sequelize) {
    // First drop the foreign key constraint from AssetMasters
    try {
      await queryInterface.sequelize.query(`
        IF EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'fk_asset_warrantystatus')
          ALTER TABLE AssetMasters DROP CONSTRAINT fk_asset_warrantystatus
      `);
      console.log('✅ Dropped foreign key: fk_asset_warrantystatus');
    } catch (error) {
      console.log('⚠️ Could not drop foreign key:', error.message);
    }

    // Then drop the table
    await queryInterface.dropTable('WarrantystatusMasters');
    console.log('✅ WarrantystatusMasters table dropped');
  }
};