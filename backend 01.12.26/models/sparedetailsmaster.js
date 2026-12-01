'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class SpareDetailsMaster extends Model {
    static associate(models) {
      // no associations for now
    }
  }

  SpareDetailsMaster.init({
    spareName: {
      type: DataTypes.STRING(150),
      allowNull: false
    },
    spareCode: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
    }
  }, {
    sequelize,
    modelName: 'SpareDetailsMaster',
    tableName: 'SpareDetailsMasters',
    timestamps: true
  });

  return SpareDetailsMaster;
};