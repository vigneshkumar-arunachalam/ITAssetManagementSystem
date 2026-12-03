'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.bulkInsert('TicketCategoryMasters', [
      {
        categoryName: 'HARDWARE',
        description: 'Issues related to IT hardware such as laptops, desktops, printers, etc.',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        categoryName: 'SOFTWARE',
        description: 'Issues related to IT software such as applications, operating systems, etc.',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        categoryName: 'General',
        description: 'Issues related to facility maintenance such as plumbing, electrical, HVAC, etc.',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date()
      },
    ], {});
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.bulkDelete('TicketCategoryMasters', null, {});
  }
};
