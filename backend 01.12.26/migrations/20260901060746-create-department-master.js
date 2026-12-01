'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('DepartmentMasters', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      deptName: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      deptCode: {
        type: Sequelize.STRING(20),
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
  },

  async down(queryInterface, Sequelize) {
    // First, drop foreign keys from AssetMasters that reference this table
    try {
      await queryInterface.sequelize.query(`
        IF EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'fk_asset_department')
          ALTER TABLE AssetMasters DROP CONSTRAINT fk_asset_department
      `);
      console.log('✅ Dropped foreign key: fk_asset_department');
    } catch (error) {
      console.log('⚠️ Could not drop foreign key fk_asset_department:', error.message);
    }

    // Also drop any other foreign keys that might reference DepartmentMasters
    try {
      await queryInterface.sequelize.query(`
        DECLARE @sql NVARCHAR(MAX) = ''
        SELECT @sql = @sql + 'ALTER TABLE ' + QUOTENAME(OBJECT_SCHEMA_NAME(parent_object_id)) + '.' + QUOTENAME(OBJECT_NAME(parent_object_id)) + ' DROP CONSTRAINT ' + QUOTENAME(name) + ';'
        FROM sys.foreign_keys
        WHERE referenced_object_id = OBJECT_ID('DepartmentMasters')
        EXEC sp_executesql @sql
      `);
      console.log('✅ Dropped all foreign keys referencing DepartmentMasters');
    } catch (error) {
      console.log('⚠️ Could not drop some foreign keys:', error.message);
    }

    await queryInterface.dropTable('DepartmentMasters');
    console.log('✅ DepartmentMasters table dropped');
  }
};