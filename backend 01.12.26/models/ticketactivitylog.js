'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class TicketActivityLog extends Model {
    static associate(models) {
      TicketActivityLog.belongsTo(models.SLAMaster, {
        foreignKey: 'ticketId',
        as: 'ticket',
      });
      TicketActivityLog.belongsTo(models.EmployeeMaster, {
        foreignKey: 'actionBy',
        as: 'actor',
      });
    }
  }

  TicketActivityLog.init(
    {
      ticketId: { type: DataTypes.INTEGER, allowNull: false },
      actionBy: { type: DataTypes.INTEGER, allowNull: true },
      actionRole: { type: DataTypes.STRING(50), allowNull: false }, // 'IT Resource', 'IT Head', or 'User'
      statusSnapshot: { type: DataTypes.STRING(50), allowNull: true },
      kpiSnapshot: { type: DataTypes.STRING(50), allowNull: true },
      remarks: { type: DataTypes.TEXT, allowNull: false },
    },
    {
      sequelize,
      modelName: 'TicketActivityLog',
      tableName: 'TicketActivityLogs',
    }
  );

  return TicketActivityLog;
};
