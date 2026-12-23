'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class TicketIssueTypeMaster extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  TicketIssueTypeMaster.init({
    ticketCategoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,

    },
    ticketSubCategoryId: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    issueTypeName: {
      type: DataTypes.STRING(150),
      allowNull: false,
    },
    priority: {
      type: DataTypes.STRING(30),
      allowNull: false,
      defaultValue: 'Medium',
    },

    ITClosingDay: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 2,
    },
    ITResourceId: {
      type: DataTypes.INTEGER, allowNull: true
    },

    isActive: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  }, {
    sequelize,
    modelName: 'TicketIssueTypeMaster',
    tableName: 'TicketIssueTypeMasters',
  });
  return TicketIssueTypeMaster;
};