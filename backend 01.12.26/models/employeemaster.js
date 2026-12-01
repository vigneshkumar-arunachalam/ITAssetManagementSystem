'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class EmployeeMaster extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      EmployeeMaster.belongsTo(models.DepartmentMaster, {
        foreignKey: 'departmentId',
        as: 'department'
      });
      EmployeeMaster.belongsTo(models.LocationMaster, {
        foreignKey: 'locationId',
        as: 'location'
      });
      EmployeeMaster.belongsTo(models.DesignationMaster, {
        foreignKey: 'designationId',
        as: 'designation'
      });
      EmployeeMaster.hasMany(models.AssetMaster, {
        foreignKey: 'employeecode',
        sourceKey: 'employeeCode',
        as: 'assets'
      });
      EmployeeMaster.hasOne(models.UserLogin, {
        foreignKey: 'employeeId',
        as: 'loginInfo'
      });

    }
  }
  EmployeeMaster.init({
    employeeName: { type: DataTypes.STRING(100), allowNull: false },
    employeeCode: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    email: { type: DataTypes.STRING(100), allowNull: false, validate: { isEmail: false } },
    locationId: { type: DataTypes.INTEGER, allowNull: false },
    departmentId: { type: DataTypes.INTEGER, allowNull: false },
    designationId: { type: DataTypes.INTEGER, allowNull: false },

    role:{type:DataTypes.STRING(50),allowNull:false,defaultValue:'Employee'},
    username:{
      type:DataTypes.STRING(50),allowNull:true
    },
    passwordHash:{type:DataTypes.STRING(255),allowNull:true}
    // createdAt: {type: DataTypes.DATE, defaultValue: DataTypes.NOW},
    // updatedAt: {type: DataTypes.DATE, defaultValue: DataTypes.NOW}
  }, {
    sequelize,
    modelName: 'EmployeeMaster',
    tableName: 'EmployeeMasters',
    defaultScope: {
      attributes: { exclude: ['passwordHash'] }
    },
    timestamps: true,
    indexes: [
      {
        unique: true,
        fields: ['employeeCode']
      },
      {
        unique: false,
        fields: ['email']
      }
    ],
    createdAt: 'createdAt',
    updatedAt: 'updatedAt'
  });
  return EmployeeMaster;
};