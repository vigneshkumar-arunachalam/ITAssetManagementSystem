'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class AssetTransfer extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      AssetTransfer.belongsTo(models.AssetMaster, { foreignKey: 'assetId', as: 'asset' });
      AssetTransfer.belongsTo(models.DepartmentMaster, { foreignKey: 'sourceDepartmentId', as: 'sourceDepartment' });
      AssetTransfer.belongsTo(models.DepartmentMaster, { foreignKey: 'newDepartmentId', as: 'newDepartment' });
      AssetTransfer.belongsTo(models.EmployeeMaster, { foreignKey: 'newEmployeeCode', targetKey: 'employeeCode', as: 'newEmployee' });
      AssetTransfer.belongsTo(models.EmployeeMaster, {  foreignKey: 'sourceEmployeeCode',  targetKey: 'employeeCode',  as: 'sourceEmployee'});
      AssetTransfer.belongsTo(models.LocationMaster, { foreignKey: 'newLocationId', as: 'newLocation' });
      AssetTransfer.belongsTo(models.AssetconditionMaster, { foreignKey: 'assetConditionId', as: 'assetCondition' });
      AssetTransfer.belongsTo(models.LocationMaster, {foreignKey: 'sourceLocationId',as: 'sourceLocation'});
    }
  }
  AssetTransfer.init({
    assetId: { type: DataTypes.INTEGER, allowNull: false },
    assetName: { type: DataTypes.STRING(200), allowNull: true },
    transferDate: { type: DataTypes.DATEONLY, allowNull: false },
    transferType: { type: DataTypes.STRING(50), allowNull: false, defaultValue: 'Transfer' },
    sourceDepartmentId: { type: DataTypes.INTEGER, allowNull: true },
    sourceEmployeeCode: { type: DataTypes.STRING(50), allowNull: true },
    sourceLocationId: { type: DataTypes.INTEGER, allowNull: true },
    newDepartmentId: { type: DataTypes.INTEGER, allowNull: true },
    newEmployeeCode: { type: DataTypes.STRING(50), allowNull: true },

    newLocationId: { type: DataTypes.INTEGER, allowNull: true },
    assetConditionId: { type: DataTypes.INTEGER, allowNull: true },
    remarks: { type: DataTypes.TEXT, allowNull: true },
    status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'Completed' },
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true },

    // ✅ Repair Service fields
    assetIssue: { type: DataTypes.STRING(500), allowNull: true },
    assetIssueDate: { type: DataTypes.DATEONLY, allowNull: true },
    actionTaken: { type: DataTypes.STRING(500), allowNull: true },
    actionTakenDate: { type: DataTypes.DATEONLY, allowNull: true },
    vendorName: { type: DataTypes.STRING(150), allowNull: true },
    vendorBillNo: { type: DataTypes.STRING(100), allowNull: true },
    cost: { type: DataTypes.DECIMAL(15, 2), allowNull: true },
   
    idleFromDate: { type: DataTypes.DATEONLY, allowNull: true },
    inUseFromDate: { type: DataTypes.DATEONLY, allowNull: true },
    sparesJson: { type: DataTypes.TEXT, allowNull: true },
    sparesCost: { type: DataTypes.DECIMAL(15, 2), allowNull: true },

  }, {
    sequelize,
    modelName: 'AssetTransfer',
    tableName: 'AssetTransfers',
    timestamps: true,
  });
  return AssetTransfer;
};