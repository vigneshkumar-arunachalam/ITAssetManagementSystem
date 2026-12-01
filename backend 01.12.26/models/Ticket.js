// models/Ticket.js
module.exports = (sequelize, DataTypes) => {
  const Ticket = sequelize.define('Ticket', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    ticketNumber: { type: DataTypes.STRING(30), allowNull: false, unique: true },
    
    issueType: { type: DataTypes.STRING(30), allowNull: false }, // e.g. 'IT_HARDWARE'
    assetType: DataTypes.STRING(50),                             // e.g. 'Laptop'
    assetId: DataTypes.STRING(50),                               // e.g. 'IAP-002'
    issueProblem: DataTypes.STRING(100),                         // e.g. 'RAM issue'
    otherDescription: DataTypes.TEXT,
    additionalRemarks: DataTypes.TEXT,
    
    status: { type: DataTypes.STRING(30), allowNull: false, defaultValue: 'ASSIGNED' },
    
    raisedByEmployeeId: { type: DataTypes.INTEGER, allowNull: false },
    assignedToEmployeeId: DataTypes.INTEGER,
    
    departmentId: DataTypes.INTEGER,
    locationId: DataTypes.INTEGER,
    
    isActive: { type: DataTypes.BOOLEAN, defaultValue: true },
  }, { timestamps: true, tableName: 'Tickets' });

  // Connect it to your existing tables!
  Ticket.associate = (models) => {
    Ticket.belongsTo(models.EmployeeMaster, { as: 'Requester', foreignKey: 'raisedByEmployeeId' });
    Ticket.belongsTo(models.EmployeeMaster, { as: 'Assignee', foreignKey: 'assignedToEmployeeId' });
    Ticket.belongsTo(models.DepartmentMaster, { as: 'Department', foreignKey: 'departmentId' });
    Ticket.belongsTo(models.LocationMaster, { as: 'Location', foreignKey: 'locationId' });
  };
  
  return Ticket;
};