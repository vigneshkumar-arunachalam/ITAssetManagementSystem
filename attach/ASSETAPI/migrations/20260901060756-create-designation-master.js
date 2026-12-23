'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('DesignationMasters', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      designationName: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      designationCode: {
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
    // Drop all foreign keys referencing DesignationMasters
    try {
      await queryInterface.sequelize.query(`
        DECLARE @sql NVARCHAR(MAX) = ''
        SELECT @sql = @sql + 'ALTER TABLE ' + QUOTENAME(OBJECT_SCHEMA_NAME(parent_object_id)) + '.' + QUOTENAME(OBJECT_NAME(parent_object_id)) + ' DROP CONSTRAINT ' + QUOTENAME(name) + ';'
        FROM sys.foreign_keys
        WHERE referenced_object_id = OBJECT_ID('DesignationMasters')
        EXEC sp_executesql @sql
      `);
      console.log('✅ Dropped all foreign keys referencing DesignationMasters');
    } catch (error) {
      console.log('⚠️ Could not drop some foreign keys:', error.message);
    }

    await queryInterface.dropTable('DesignationMasters');
    console.log('✅ DesignationMasters table dropped');
  }
};