'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class LocationMaster extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      LocationMaster.hasMany(models.EmployeeMaster, {
        foreignKey: 'locationId',
        as: 'employees'
      });
    }
  }
  LocationMaster.init({
    locationName:{type: DataTypes.STRING(100), allowNull: false}, 
    locationCode: {type: DataTypes.STRING(20), allowNull: false, unique: true},
    // models/locationmaster.js
locationShortName: {
  type: DataTypes.STRING(20),
  allowNull: true
},
    isActive: {type: DataTypes.BOOLEAN, defaultValue: true},
    // createdAt: {type: DataTypes.DATE, defaultValue: DataTypes.NOW},
    // updatedAt: {type: DataTypes.DATE, defaultValue: DataTypes.NOW}
  }, {
    sequelize,
    modelName: 'LocationMaster',
    tableName: 'LocationMasters',
    timestamps: true,
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  });
  return LocationMaster;
};