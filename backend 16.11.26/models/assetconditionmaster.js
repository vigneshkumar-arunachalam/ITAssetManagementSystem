'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class AssetconditionMaster extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      AssetconditionMaster.hasMany(models.AssetMaster, {
        foreignKey: 'assetconditionId',
        as: 'assetcondition'
      })
    }
  }
  AssetconditionMaster.init({
    assetconditionName:{
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    assetconditionCode:{
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    isActive:{
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    }
  }, {
    sequelize,
    modelName: 'AssetconditionMaster',
    tableName: 'AssetconditionMasters',
    timestamps: true,
  });
  return AssetconditionMaster;
};