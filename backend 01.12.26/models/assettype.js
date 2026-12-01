'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class AssetType extends Model {

    static associate(models) {
      AssetType.hasMany(models.AssetMaster, {
        foreignKey: 'assetTypeId',
        as: 'assets'
      });
    }
  }
  AssetType.init({
    assetTypeName: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    assetTypeShortName: {
      type: DataTypes.STRING(20),
      allowNull: true
    },
    assetTypeCode: {
      type: DataTypes.STRING(20),
      allowNull: false,
      unique: true
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      
      defaultValue: true
    }
  }, {
    sequelize,
    modelName: 'AssetType',
     tableName: 'AssetTypes',
    timestamps: true
  });
  return AssetType;
};