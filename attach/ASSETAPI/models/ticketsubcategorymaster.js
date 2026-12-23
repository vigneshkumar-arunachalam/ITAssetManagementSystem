'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class TicketSubCategoryMaster extends Model {
  
    static associate(models) {
      // define association here
      TicketSubCategoryMaster.belongsTo(models.TicketCategoryMaster,{
        foreignKey: 'ticketCategoryId',
        as: 'category',
      })
    }
  }
  TicketSubCategoryMaster.init({
    ticketCategoryId: {type:DataTypes.INTEGER, allowNull: false},
    subCategoryName: {type:DataTypes.STRING(100), allowNull: false},
    ITResourceIds:{
      type:DataTypes.STRING(100),
      allowNull:true,
    },

    isActive: {type:DataTypes.BOOLEAN, allowNull: false, defaultValue: true}
  }, {
    sequelize,
    modelName: 'TicketSubCategoryMaster',
    tableName: 'TicketSubCategoryMasters',
  });
  return TicketSubCategoryMaster;
};