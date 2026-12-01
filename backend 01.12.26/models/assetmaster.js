'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class AssetMaster extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */


    static associate(models) {
      // define association here

      AssetMaster.belongsTo(models.AssetstatusMaster, {
        foreignKey: 'assetstatusId',
        as: 'assetStatus'
      });
      AssetMaster.belongsTo(models.AssetconditionMaster, {
        foreignKey: 'assetconditionId',
        as: 'assetCondition'
      });
      AssetMaster.belongsTo(models.WarrantystatusMaster, {
        foreignKey: 'warrantystatusId',
        as: 'warrantyStatus'
      });
      AssetMaster.belongsTo(models.EmployeeMaster, {
        foreignKey: 'employeecode',
        targetKey: 'employeeCode',
        as: 'assignedEmployee'
      });
      AssetMaster.belongsTo(models.LocationMaster, {
        foreignKey: 'locationId',
        as: 'location'
      });
      AssetMaster.belongsTo(models.DepartmentMaster, {
        foreignKey: 'departmentId',
        as: 'department'
      });

      AssetMaster.belongsTo(models.AssetType, {
        foreignKey: 'assetTypeID',
        as: 'assetType'
      });

      AssetMaster.belongsTo(models.VendorMaster, {
        foreignKey: 'vendorId',
        as: 'vendor'
      });

    }
  }
  AssetMaster.init({
    assetID: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true
    },
    assetTypeID: {
      type: DataTypes.INTEGER,
      allowNull: true
    },
    serialNumber: {
      type: DataTypes.STRING(100),
      allowNull: true,
      unique: true
    },
    brand: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    model: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    PONumber: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    assetPurchaseDate: {
      type: DataTypes.DATE,
      allowNull: true
    },
    assetInstallationDate: {
      type: DataTypes.DATE,
      allowNull: true
    },
    assetInstalledBy: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    assetstatusId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    assetconditionId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    employeecode: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    locationId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    departmentId: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    warrantystartdate: {
      type: DataTypes.DATE,
      allowNull: true
    },
    warrantyenddate: {
      type: DataTypes.DATE,
      allowNull: true
    },
    warrantystatusid: {
      type: DataTypes.INTEGER,
      allowNull: true,
      references: {
        model: 'WarrantystatusMasters',
        key: 'id'
      }
    },
    unitprice: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true,
      defaultValue: 0.00,
      validate: {
        min: 0
      }
    },
    GSTvalue: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true,
      defaultValue: 0.00,
      validate: {
        min: 0
      }
    },
    totalcost: {
      type: DataTypes.DECIMAL(15, 2),
      allowNull: true,
      defaultValue: 0.00,
      validate: {
        min: 0
      }
    },
    assetDescription: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    assetage: {
      type: DataTypes.DECIMAL(5, 2),
      allowNull: true,

    },
    remarks: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    processor: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    RAM: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    HDD: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    Monitor: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: true
    },
    storage: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    OS: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
    vendorId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
     usageType: {
      type: DataTypes.STRING(50),
      allowNull: true
    },
     usageTypeDescription: {
      type: DataTypes.STRING(255),
      allowNull: true
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    },

  }, {
    sequelize,
    modelName: 'AssetMaster',
    tableName: 'AssetMasters',
    timestamps: true,
  });
  return AssetMaster;
};