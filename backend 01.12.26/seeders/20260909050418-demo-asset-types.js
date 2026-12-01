'use strict';
const { readCSV, convertTypes, addTimestamps } = require('../utils/csvReader');

module.exports = {
  async up(queryInterface, Sequelize) {
    try {
      console.log('📦 Seeding asset types...');
      const rawData = await readCSV('assettypes.csv');
      const typeMap = {
        isActive: (v) => v.toLowerCase() === 'true'
      };
      const convertedData = convertTypes(rawData, typeMap);
      const dataWithTimestamps = addTimestamps(convertedData);
      await queryInterface.bulkInsert('AssetTypes', dataWithTimestamps);
      console.log(`✅ Inserted ${dataWithTimestamps.length} asset types`);
    } catch (error) {
      console.error('❌ Error seeding asset types:', error.message);
      throw error;
    }
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('AssetTypes', null, {});
  }
};