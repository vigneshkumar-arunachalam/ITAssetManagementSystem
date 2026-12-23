'use strict';
const { Model } = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class WarrantystatusMaster extends Model {
    static associate(models) {
      WarrantystatusMaster.hasMany(models.AssetMaster, {
        foreignKey: 'warrantystatusid',  // ✅ Fixed: Use lowercase to match migration
        as: 'warrantyStatus'  // ✅ Fixed: Better alias name
      });
    }
  }
  WarrantystatusMaster.init({
    warrantystatusName: {  // ✅ Fixed: Lowercase to match migration
      type: DataTypes.STRING(100),
      allowNull: false
    },
    warrantystatusCode: {  // ✅ Fixed: Lowercase to match migration
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true
    }
  }, {
    sequelize,
    modelName: 'WarrantystatusMaster',
    tableName: 'WarrantystatusMasters',
    timestamps: true,
  });
  return WarrantystatusMaster;
};