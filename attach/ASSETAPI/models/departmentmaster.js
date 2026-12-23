'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class DepartmentMaster extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      DepartmentMaster.hasMany(models.EmployeeMaster, {
        foreignKey: 'departmentId',
        as: 'employees'
      });
    }
  }
  DepartmentMaster.init({
    deptName: 
    {
      type: DataTypes.STRING(100), 
      allowNull: false
    },
      departmentShortName: {  // ✅ Add this
      type: DataTypes.STRING(20),
      allowNull: true
    },
    deptCode: {
      type: DataTypes.STRING(20), 
      allowNull: false, unique: true
    },
     departmentGroup: {
      type: DataTypes.STRING(100), // Change to DataTypes.INTEGER if you made it an ID
      allowNull: true
    },
    isActive: {
      type: DataTypes.BOOLEAN, 
      defaultValue: true
    },
    // createdAt: {type: DataTypes.DATE, defaultValue: DataTypes.NOW},
    // updatedAt: {type: DataTypes.DATE, defaultValue: DataTypes.NOW}
  }, {
    sequelize,
    modelName: 'DepartmentMaster',
    tableName: 'DepartmentMasters',
    timestamps: true,
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  });
  return DepartmentMaster;
};