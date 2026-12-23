'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class AssetstatusMaster extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      AssetstatusMaster.hasMany(models.AssetMaster, {
        foreignKey: 'assetstatusId',
        as: 'assetstatus'
      })
    }
  }
  AssetstatusMaster.init({
    assetstatusName:{
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    assetstatusCode:{
        type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    } ,
    isActive:{
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    }
  }, {
    sequelize,
    modelName: 'AssetstatusMaster',
    tableName: 'AssetstatusMasters',
    timestamps: true,
  });
  return AssetstatusMaster;
};