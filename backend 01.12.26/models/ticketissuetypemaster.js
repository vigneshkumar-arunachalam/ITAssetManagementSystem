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
    issueTypeName: {
      type: DataTypes.STRING(150),
      allowNull: false,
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