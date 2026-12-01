'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class DesignationMaster extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      DesignationMaster.hasMany(models.EmployeeMaster, {
        foreignKey: 'designationId',
        as: 'employees'
      });
    }
  }
  DesignationMaster.init({
    designationName: {type: DataTypes.STRING(100), allowNull: false},
     designationShortName: {  // ✅ Add this
      type: DataTypes.STRING(20),
      allowNull: true
    },
    designationCode: {type: DataTypes.STRING(20), allowNull: false, unique: true},
    isActive: {type: DataTypes.BOOLEAN, defaultValue: true},
    // createdAt: {type: DataTypes.DATE, defaultValue: DataTypes.NOW},
    // updatedAt: {type: DataTypes.DATE, defaultValue: DataTypes.NOW}
  }, {
    sequelize,
    modelName: 'DesignationMaster',
    tableName: 'DesignationMasters',
    timestamps: true,
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  });
  return DesignationMaster;
};