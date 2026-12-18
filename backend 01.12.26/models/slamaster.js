'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class SLAMaster extends Model {
    static associate(models) {
      SLAMaster.belongsTo(models.TicketCategoryMaster, {
        foreignKey: 'ticketTypeID',
        as: 'category',
      });
      SLAMaster.belongsTo(models.TicketSubCategoryMaster, {
        foreignKey: 'ticketSubCategoryId',
        as: 'subCategory',
      });
      SLAMaster.belongsTo(models.TicketIssueTypeMaster, {
        foreignKey: 'issueTypeId',
        as: 'issueType',
      });
      SLAMaster.belongsTo(models.EmployeeMaster, {
        foreignKey: 'ITResourceId',
        as: 'itResource',
      });
      SLAMaster.belongsTo(models.LocationMaster, {
        foreignKey: 'locationId',
        as: 'location',
      });
      SLAMaster.belongsTo(models.EmployeeMaster, {
        foreignKey: 'raisedBy',
        as: 'raisedByEmployee',
      });
      SLAMaster.hasMany(models.TicketActivityLog, {
        foreignKey: 'ticketId',
        as: 'activityLogs',
      });

    }
  }

  SLAMaster.init(
    {
      ticketTypeID: { type: DataTypes.INTEGER, allowNull: false },
      ticketSubCategoryId: { type: DataTypes.INTEGER, allowNull: true },
      assetID: { type: DataTypes.STRING(100), allowNull: true },
      issueTypeId: { type: DataTypes.INTEGER, allowNull: true },
      otherIssueDescription: { type: DataTypes.STRING(500), allowNull: true },
      locationId: { type: DataTypes.INTEGER, allowNull: true },
      remark: { type: DataTypes.TEXT, allowNull: true },
      userPriorityId: { type: DataTypes.INTEGER, allowNull: true },
      expectedClosingDate: { type: DataTypes.DATEONLY, allowNull: true },
      ITPriorityId: { type: DataTypes.INTEGER, allowNull: true },
      ITClosingDate: { type: DataTypes.DATEONLY, allowNull: true },
      ITResourceId: { type: DataTypes.INTEGER, allowNull: true },
      generalRequirement: { type: DataTypes.TEXT, allowNull: true },
      raisedBy: {
        type: DataTypes.INTEGER,
        allowNull: true,
      },
      ITResourceDescription: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      ITHeadDescription: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      KPIStatus: {
        type: DataTypes.STRING(50),
        allowNull: false,
        defaultValue: 'Open',
      },
      userDescription: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      raiseConcern: {
        type: DataTypes.TEXT,
        allowNull: true,
      },
      deleteRemark: {
        type: DataTypes.STRING(500),
        allowNull: true,
      },


      status: { type: DataTypes.STRING(50), allowNull: false, defaultValue: 'Open' },
      isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true },
    },
    {
      sequelize,
      modelName: 'SLAMaster',
      tableName: 'SLAMasters',
    }
  );

  return SLAMaster;
};
