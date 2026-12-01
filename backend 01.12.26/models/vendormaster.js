'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class VendorMaster extends Model {
    static associate(models) {
      VendorMaster.hasMany(models.AssetMaster, {
        foreignKey: 'vendorId',
        as: 'assets'
      });
    }
  }

  VendorMaster.init({
    vendorName: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    vendorCode: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true
    },
    phone: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    email: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    address: {
      type: DataTypes.STRING(300),
      allowNull: true
    },
    gstNumber: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    contactPerson: {
      type: DataTypes.STRING(100),
      allowNull: true
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    }
  }, {
    sequelize,
    modelName: 'VendorMaster',
    tableName: 'VendorMasters',
    timestamps: true
  });

  return VendorMaster;
};