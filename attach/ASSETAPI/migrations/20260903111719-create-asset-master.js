'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('AssetMasters', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      assetID: {
        type: Sequelize.STRING(50),
        allowNull: false,
        unique: true
      },
      assetTypeID: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      serialNumber: {
        type: Sequelize.STRING(100),
        allowNull: true,
        unique: true
      },
      brand: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      model: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      PONumber: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      assetPurchaseDate: {
        type: Sequelize.DATEONLY,
        allowNull: true
      },
      assetInstallationDate: {
        type: Sequelize.DATEONLY,
        allowNull: true
      },
      assetInstalledBy: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      assetstatusId: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      assetconditionId: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      employeecode: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      locationId: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      departmentId: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      warrantystartdate: {
        type: Sequelize.DATEONLY,
        allowNull: true
      },
      warrantyenddate: {
        type: Sequelize.DATEONLY,
        allowNull: true
      },
      warrantystatusid: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      unitprice: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: true,
        defaultValue: 0.00
      },
      GSTvalue: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: true,
        defaultValue: 0.00
      },
      totalcost: {
        type: Sequelize.DECIMAL(15, 2),
        allowNull: true,
        defaultValue: 0.00
      },
      assetDescription: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      assetage: {
        type: Sequelize.DECIMAL(5, 2),
        allowNull: true,
        defaultValue: 0.00
      },
      remarks: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      processor: {
        type: Sequelize.STRING(100),
        allowNull: true
      },
      RAM: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      HDD: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      Monitor: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true,
        defaultValue: 0.00
      },
      storage: {
        type: Sequelize.STRING(50),
        allowNull: true
      },
      OS: {
        type: Sequelize.STRING(50),
        allowNull: true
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

    // Add foreign keys
    const foreignKeys = [
      { name: 'fk_asset_assetstatus', column: 'assetstatusId', ref: 'AssetstatusMasters' },
      { name: 'fk_asset_assetcondition', column: 'assetconditionId', ref: 'AssetconditionMasters' },
      { name: 'fk_asset_location', column: 'locationId', ref: 'LocationMasters' },
      { name: 'fk_asset_department', column: 'departmentId', ref: 'DepartmentMasters' },
      { name: 'fk_asset_warrantystatus', column: 'warrantystatusid', ref: 'WarrantystatusMasters' },
      { name: 'fk_asset_employee', column: 'employeecode', ref: 'EmployeeMasters', refColumn: 'employeeCode' }
    ];

    for (const fk of foreignKeys) {
      try {
        const refColumn = fk.refColumn || 'id';
        await queryInterface.sequelize.query(`
          ALTER TABLE AssetMasters 
          ADD CONSTRAINT ${fk.name} 
          FOREIGN KEY (${fk.column}) 
          REFERENCES ${fk.ref}(${refColumn}) 
          ON DELETE SET NULL 
          ON UPDATE CASCADE
        `);
        console.log(`✅ Added foreign key: ${fk.name}`);
      } catch (error) {
        console.log(`⚠️ Could not add foreign key ${fk.name}:`, error.message);
      }
    }

    // Add indexes
    await queryInterface.addIndex('AssetMasters', ['assetID'], {
      unique: true,
      name: 'unique_asset_id'
    });
    await queryInterface.addIndex('AssetMasters', ['serialNumber'], {
      unique: true,
      name: 'unique_serial_number'
    });
    await queryInterface.addIndex('AssetMasters', ['assetstatusId']);
    await queryInterface.addIndex('AssetMasters', ['assetconditionId']);
    await queryInterface.addIndex('AssetMasters', ['employeecode']);
    await queryInterface.addIndex('AssetMasters', ['locationId']);
    await queryInterface.addIndex('AssetMasters', ['departmentId']);
    await queryInterface.addIndex('AssetMasters', ['warrantystatusid']);
  },

  async down(queryInterface, Sequelize) {
    // Drop all foreign keys first
    const foreignKeys = [
      'fk_asset_assetstatus',
      'fk_asset_assetcondition',
      'fk_asset_location',
      'fk_asset_department',
      'fk_asset_warrantystatus',
      'fk_asset_employee'
    ];

    for (const fk of foreignKeys) {
      try {
        await queryInterface.sequelize.query(`
          IF EXISTS (SELECT * FROM sys.foreign_keys WHERE name = '${fk}')
            ALTER TABLE AssetMasters DROP CONSTRAINT ${fk}
        `);
        console.log(`✅ Dropped foreign key: ${fk}`);
      } catch (error) {
        console.log(`⚠️ Could not drop foreign key ${fk}:`, error.message);
      }
    }

    await queryInterface.dropTable('AssetMasters');
    console.log('✅ AssetMasters table dropped');
  }
};