'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('EmployeeMasters', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      employeeName: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      employeeCode: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true
      },
      email: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      locationId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'LocationMasters',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'NO ACTION'
      },
      departmentId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'DepartmentMasters',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'NO ACTION'
      },
      designationId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'DesignationMasters',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'NO ACTION'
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
    // Drop foreign keys from AssetMasters that reference EmployeeMasters
    try {
      await queryInterface.sequelize.query(`
        IF EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'fk_asset_employee')
          ALTER TABLE AssetMasters DROP CONSTRAINT fk_asset_employee
      `);
      console.log('✅ Dropped foreign key: fk_asset_employee');
    } catch (error) {
      console.log('⚠️ Could not drop foreign key fk_asset_employee:', error.message);
    }

    // Drop all foreign keys referencing EmployeeMasters
    try {
      await queryInterface.sequelize.query(`
        DECLARE @sql NVARCHAR(MAX) = ''
        SELECT @sql = @sql + 'ALTER TABLE ' + QUOTENAME(OBJECT_SCHEMA_NAME(parent_object_id)) + '.' + QUOTENAME(OBJECT_NAME(parent_object_id)) + ' DROP CONSTRAINT ' + QUOTENAME(name) + ';'
        FROM sys.foreign_keys
        WHERE referenced_object_id = OBJECT_ID('EmployeeMasters')
        EXEC sp_executesql @sql
      `);
      console.log('✅ Dropped all foreign keys referencing EmployeeMasters');
    } catch (error) {
      console.log('⚠️ Could not drop some foreign keys:', error.message);
    }

    await queryInterface.dropTable('EmployeeMasters');
    console.log('✅ EmployeeMasters table dropped');
  }
};