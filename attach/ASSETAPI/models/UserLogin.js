'use strict';
const { Model } = require('sequelize');
const bcrypt = require('bcryptjs');

module.exports = (sequelize, DataTypes) => {
  class UserLogin extends Model {
    static associate(models) {
      UserLogin.belongsTo(models.EmployeeMaster, { foreignKey: 'employeeId', as: 'employee' });
    }
    async validPassword(password) {
      return await bcrypt.compare(password, this.passwordHash);
    }
  }
  UserLogin.init({
    username: { type: DataTypes.STRING(50), allowNull: false },
    passwordHash: { type: DataTypes.STRING(255), allowNull: false },
    role: { type: DataTypes.STRING(50), allowNull: false, defaultValue: 'Employee' },
    employeeId: { type: DataTypes.INTEGER, allowNull: false, unique: true }
  }, {
    sequelize,
    modelName: 'UserLogin',
    tableName: 'UserLogins',
    timestamps: true,
    hooks: {
      beforeCreate: async (user) => {
        if (user.passwordHash) {
          const salt = await bcrypt.genSalt(10);
          user.passwordHash = await bcrypt.hash(user.passwordHash, salt);
        }
      }
    }
  });
  return UserLogin;
};
