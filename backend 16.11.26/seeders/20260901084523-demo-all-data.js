'use strict';
const { readCSV, convertTypes, addTimestamps } = require('../utils/csvReader');

module.exports = {
  async up(queryInterface, Sequelize) {
    try {
      console.log('🌍 Starting database seeding...\n');

      // 1. Insert Locations
      console.log('📍 Seeding locations...');
      const locations = await readCSV('locations.csv');
      const locationData = addTimestamps(convertTypes(locations, { 
        isActive: (v) => v.toLowerCase() === 'true' 
      }));
      await queryInterface.bulkInsert('LocationMasters', locationData, {});
      console.log(`✅ Inserted ${locationData.length} locations\n`);

      // 2. Insert Departments
      console.log('🏢 Seeding departments...');
      const departments = await readCSV('departments.csv');
      const deptData = addTimestamps(convertTypes(departments, { 
        isActive: (v) => v.toLowerCase() === 'true' 
      }));
      await queryInterface.bulkInsert('DepartmentMasters', deptData, {});
      console.log(`✅ Inserted ${deptData.length} departments\n`);

      // 3. Insert Designations
      console.log('👔 Seeding designations...');
      const designations = await readCSV('designations.csv');
      const desData = addTimestamps(convertTypes(designations, { 
        isActive: (v) => v.toLowerCase() === 'true' 
      }));
      await queryInterface.bulkInsert('DesignationMasters', desData, {});
      console.log(`✅ Inserted ${desData.length} designations\n`);

      // 4. Insert Employees with Duplicate Handling
      console.log('👤 Seeding employees...');
      const employees = await readCSV('employees.csv');
      console.log(`📊 Read ${employees.length} employees from CSV`);
      
      // Get IDs from database
      const [locationsDB, deptsDB, desDB] = await Promise.all([
        queryInterface.sequelize.query(
          `SELECT id, locationName FROM LocationMasters WHERE isActive = 1`,
          { type: Sequelize.QueryTypes.SELECT }
        ),
        queryInterface.sequelize.query(
          `SELECT id, deptName, deptCode FROM DepartmentMasters WHERE isActive = 1`,
          { type: Sequelize.QueryTypes.SELECT }
        ),
        queryInterface.sequelize.query(
          `SELECT id, designationName, designationCode FROM DesignationMasters WHERE isActive = 1`,
          { type: Sequelize.QueryTypes.SELECT }
        )
      ]);

      // Create case-insensitive maps
      function createCaseInsensitiveMap(data, keyField) {
        const map = new Map();
        data.forEach(item => {
          const value = item[keyField];
          if (value) {
            map.set(value, item.id);
            map.set(value.toUpperCase(), item.id);
            map.set(value.toLowerCase(), item.id);
            const titleCase = value.toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
            map.set(titleCase, item.id);
            const noSpaces = value.replace(/\s+/g, '');
            map.set(noSpaces, item.id);
            map.set(noSpaces.toUpperCase(), item.id);
            map.set(noSpaces.toLowerCase(), item.id);
            const noSpecial = value.replace(/[^a-zA-Z0-9]/g, '');
            map.set(noSpecial, item.id);
            map.set(noSpecial.toUpperCase(), item.id);
            map.set(noSpecial.toLowerCase(), item.id);
          }
        });
        return map;
      }

      const locMap = createCaseInsensitiveMap(locationsDB, 'locationName');
      const deptMap = createCaseInsensitiveMap(deptsDB, 'deptName');
      const desMap = createCaseInsensitiveMap(desDB, 'designationName');

      // Also add code mappings
      deptsDB.forEach(d => {
        if (d.deptCode) {
          deptMap.set(d.deptCode, d.id);
          deptMap.set(d.deptCode.toUpperCase(), d.id);
          deptMap.set(d.deptCode.toLowerCase(), d.id);
        }
      });
      desDB.forEach(d => {
        if (d.designationCode) {
          desMap.set(d.designationCode, d.id);
          desMap.set(d.designationCode.toUpperCase(), d.id);
          desMap.set(d.designationCode.toLowerCase(), d.id);
        }
      });

      // Helper to find best match
      function findBestMatch(value, map) {
        if (!value) return null;
        const cleanValue = value.trim();
        if (map.has(cleanValue)) return map.get(cleanValue);
        if (map.has(cleanValue.toUpperCase())) return map.get(cleanValue.toUpperCase());
        if (map.has(cleanValue.toLowerCase())) return map.get(cleanValue.toLowerCase());
        const titleCase = cleanValue.toLowerCase().replace(/\b\w/g, l => l.toUpperCase());
        if (map.has(titleCase)) return map.get(titleCase);
        const noSpaces = cleanValue.replace(/\s+/g, '');
        if (map.has(noSpaces) || map.has(noSpaces.toUpperCase()) || map.has(noSpaces.toLowerCase())) {
          return map.get(noSpaces) || map.get(noSpaces.toUpperCase()) || map.get(noSpaces.toLowerCase());
        }
        const noSpecial = cleanValue.replace(/[^a-zA-Z0-9]/g, '');
        if (map.has(noSpecial) || map.has(noSpecial.toUpperCase()) || map.has(noSpecial.toLowerCase())) {
          return map.get(noSpecial) || map.get(noSpecial.toUpperCase()) || map.get(noSpecial.toLowerCase());
        }
        return null;
      }

      // Track used emails to skip duplicates
      const usedEmails = new Set();
      const mappedEmployees = [];
      const duplicateEmails = [];
      const errors = [];

      for (let i = 0; i < employees.length; i++) {
        const emp = employees[i];
        
        const locValue = (emp.locationName || emp.locationCode || '').trim();
        const deptValue = (emp.deptName || emp.deptCode || '').trim();
        const desValue = (emp.designationName || emp.designationCode || '').trim();
        const email = (emp.email || '').trim().toLowerCase();

        // Check for duplicate email
        if (usedEmails.has(email)) {
          duplicateEmails.push({
            row: i + 1,
            employeeName: emp.employeeName,
            employeeCode: emp.employeeCode,
            email: email
          });
          continue;
        }

        const locId = findBestMatch(locValue, locMap);
        const deptId = findBestMatch(deptValue, deptMap);
        const desId = findBestMatch(desValue, desMap);

        if (!locId || !deptId || !desId) {
          errors.push({
            row: i + 1,
            employeeName: emp.employeeName,
            employeeCode: emp.employeeCode,
            locationValue: locValue,
            deptValue: deptValue,
            desValue: desValue
          });
        } else {
          usedEmails.add(email);
          mappedEmployees.push({
            employeeName: emp.employeeName,
            employeeCode: emp.employeeCode,
            email: email,
            locationId: locId,
            departmentId: deptId,
            designationId: desId
          });
        }
      }

      if (duplicateEmails.length > 0) {
        console.log(`\n⚠️ Found ${duplicateEmails.length} duplicate emails:`);
        duplicateEmails.slice(0, 10).forEach(dup => {
          console.log(`   Row ${dup.row}: ${dup.employeeName} (${dup.employeeCode}) - Email: ${dup.email}`);
        });
        if (duplicateEmails.length > 10) {
          console.log(`   ... and ${duplicateEmails.length - 10} more duplicates`);
        }
        console.log(`\n💡 These employees will be skipped. Please fix duplicate emails in your CSV.`);
      }

      if (errors.length > 0) {
        console.log(`\n⚠️ Found ${errors.length} employees with missing mappings:`);
        errors.slice(0, 5).forEach(err => {
          console.log(`   Row ${err.row}: ${err.employeeName} (${err.employeeCode})`);
          console.log(`      Location: "${err.locationValue}" -> ❌ MISSING`);
          console.log(`      Dept: "${err.deptValue}" -> ❌ MISSING`);
          console.log(`      Designation: "${err.desValue}" -> ❌ MISSING`);
        });
        if (errors.length > 5) {
          console.log(`   ... and ${errors.length - 5} more errors`);
        }
      }

      if (mappedEmployees.length === 0) {
        console.warn('\n⚠️ No valid employees to insert.');
        return;
      }

      console.log(`\n📊 Final Statistics:`);
      console.log(`   Total employees in CSV: ${employees.length}`);
      console.log(`   Duplicate emails skipped: ${duplicateEmails.length}`);
      console.log(`   Missing mappings skipped: ${errors.length}`);
      console.log(`   Valid employees to insert: ${mappedEmployees.length}`);

      const empDataWithTimestamps = addTimestamps(mappedEmployees);
      const batchSize = 50;
      let insertedCount = 0;
      
      for (let i = 0; i < empDataWithTimestamps.length; i += batchSize) {
        const batch = empDataWithTimestamps.slice(i, i + batchSize);
        console.log(`   Inserting batch ${Math.floor(i / batchSize) + 1} (${batch.length} records)...`);
        await queryInterface.bulkInsert('EmployeeMasters', batch, {});
        insertedCount += batch.length;
      }
      
      console.log(`✅ Inserted ${insertedCount} employees successfully\n`);

      // ========================================
      // 5. Insert Asset Statuses
      // ========================================
      console.log('📊 Seeding asset statuses...');
      const assetStatuses = await readCSV('assetstatuses.csv');
      const assetStatusData = addTimestamps(convertTypes(assetStatuses, { 
        isActive: (v) => v.toLowerCase() === 'true' 
      }));
      await queryInterface.bulkInsert('AssetstatusMasters', assetStatusData, {});
      console.log(`✅ Inserted ${assetStatusData.length} asset statuses\n`);

      // ========================================
      // 6. Insert Asset Conditions
      // ========================================
      console.log('🔧 Seeding asset conditions...');
      const assetConditions = await readCSV('assetconditions.csv');
      const assetConditionData = addTimestamps(convertTypes(assetConditions, { 
        isActive: (v) => v.toLowerCase() === 'true' 
      }));
      await queryInterface.bulkInsert('AssetconditionMasters', assetConditionData, {});
      console.log(`✅ Inserted ${assetConditionData.length} asset conditions\n`);

      // ========================================
      // 7. Insert Warranty Statuses
      // ========================================
      console.log('🛡️ Seeding warranty statuses...');
      const warrantyStatuses = await readCSV('warrantystatuses.csv');
      const warrantyStatusData = addTimestamps(convertTypes(warrantyStatuses, { 
        isActive: (v) => v.toLowerCase() === 'true' 
      }));
      await queryInterface.bulkInsert('WarrantystatusMasters', warrantyStatusData, {});
      console.log(`✅ Inserted ${warrantyStatusData.length} warranty statuses\n`);

      // ========================================
      // 8. Insert Assets
      // ========================================
      console.log('💻 Seeding assets...');
      const assets = await readCSV('assets.csv');
      console.log(`📊 Read ${assets.length} assets from CSV`);
      
      if (assets.length > 0) {
        // Get master data for mapping
        const [locationsDB2, deptsDB2, assetStatusDB, assetConditionDB, warrantyStatusDB, employeesDB] = await Promise.all([
          queryInterface.sequelize.query(
            `SELECT id, locationName FROM LocationMasters`,
            { type: Sequelize.QueryTypes.SELECT }
          ),
          queryInterface.sequelize.query(
            `SELECT id, deptName FROM DepartmentMasters`,
            { type: Sequelize.QueryTypes.SELECT }
          ),
          queryInterface.sequelize.query(
            `SELECT id, assetstatusName FROM AssetstatusMasters`,
            { type: Sequelize.QueryTypes.SELECT }
          ),
          queryInterface.sequelize.query(
            `SELECT id, assetconditionName FROM AssetconditionMasters`,
            { type: Sequelize.QueryTypes.SELECT }
          ),
          queryInterface.sequelize.query(
            `SELECT id, warrantystatusName FROM WarrantystatusMasters`,
            { type: Sequelize.QueryTypes.SELECT }
          ),
          queryInterface.sequelize.query(
            `SELECT employeeCode FROM EmployeeMasters`,
            { type: Sequelize.QueryTypes.SELECT }
          )
        ]);

        // Create lookup maps
        const locationMap = locationsDB2.reduce((acc, l) => ({ ...acc, [l.locationName]: l.id }), {});
        const deptMap2 = deptsDB2.reduce((acc, d) => ({ ...acc, [d.deptName]: d.id }), {});
        const assetStatusMap = assetStatusDB.reduce((acc, s) => ({ ...acc, [s.assetstatusName]: s.id }), {});
        const assetConditionMap = assetConditionDB.reduce((acc, c) => ({ ...acc, [c.assetconditionName]: c.id }), {});
        const warrantyStatusMap = warrantyStatusDB.reduce((acc, w) => ({ ...acc, [w.warrantystatusName]: w.id }), {});
        const employeeCodeSet = new Set(employeesDB.map(e => e.employeeCode));

        // Map and insert assets
        const assetData = [];
        const assetErrors = [];

        for (let i = 0; i < assets.length; i++) {
          const asset = assets[i];
          
          const assetObj = {
            assetID: asset.assetID || `AST-${String(i + 1).padStart(3, '0')}`,
            assetTypeID: parseInt(asset.assetTypeID) || 1,
            serialNumber: asset.serialNumber || null,
            brand: asset.brand || null,
            model: asset.model || null,
            PONumber: asset.PONumber || null,
            assetPurchaseDate: asset.assetPurchaseDate || null,
            assetInstallationDate: asset.assetInstallationDate || null,
            assetInstalledBy: asset.assetInstalledBy || null,
            assetstatusId: assetStatusMap[asset.assetstatusName] || 1,
            assetconditionId: assetConditionMap[asset.assetconditionName] || 1,
            employeecode: asset.employeecode || null,
            locationId: locationMap[asset.locationName] || null,
            departmentId: deptMap2[asset.deptName] || null,
            warrantystartdate: asset.warrantystartdate || null,
            warrantyenddate: asset.warrantyenddate || null,
            warrantystatusid: warrantyStatusMap[asset.warrantystatusName] || 1,
            unitprice: parseFloat(asset.unitprice) || 0,
            GSTvalue: parseFloat(asset.GSTvalue) || 0,
            totalcost: parseFloat(asset.totalcost) || 0,
            assetDescription: asset.assetDescription || null,
            assetage: parseFloat(asset.assetage) || 0,
            remarks: asset.remarks || null,
            processor: asset.processor || null,
            RAM: asset.RAM || null,
            HDD: asset.HDD || null,
            Monitor: parseFloat(asset.Monitor) || 0,
            storage: asset.storage || null,
            OS: asset.OS || null,
            isActive: true
          };

          // Validate required fields
          if (!assetObj.locationId || !assetObj.departmentId) {
            assetErrors.push({
              row: i + 1,
              assetID: assetObj.assetID,
              locationName: asset.locationName,
              deptName: asset.deptName
            });
            continue;
          }

          assetData.push(assetObj);
        }

        if (assetErrors.length > 0) {
          console.log(`\n⚠️ Found ${assetErrors.length} assets with missing mappings:`);
          assetErrors.slice(0, 5).forEach(err => {
            console.log(`   Row ${err.row}: ${err.assetID}`);
            console.log(`      Location: "${err.locationName}" -> ❌ MISSING`);
            console.log(`      Dept: "${err.deptName}" -> ❌ MISSING`);
          });
          if (assetErrors.length > 5) {
            console.log(`   ... and ${assetErrors.length - 5} more errors`);
          }
        }

        if (assetData.length > 0) {
          console.log(`\n📊 Asset Statistics:`);
          console.log(`   Total assets in CSV: ${assets.length}`);
          console.log(`   Missing mappings skipped: ${assetErrors.length}`);
          console.log(`   Valid assets to insert: ${assetData.length}`);

          // Insert assets in batches
          let assetInsertedCount = 0;
          const assetBatchSize = 50;
          
          for (let i = 0; i < assetData.length; i += assetBatchSize) {
            const batch = assetData.slice(i, i + assetBatchSize);
            const batchWithTimestamps = addTimestamps(batch);
            await queryInterface.bulkInsert('AssetMasters', batchWithTimestamps, {});
            assetInsertedCount += batch.length;
            console.log(`   Inserting asset batch ${Math.floor(i / assetBatchSize) + 1} (${batch.length} records)...`);
          }
          
          console.log(`✅ Inserted ${assetInsertedCount} assets\n`);
        } else {
          console.log('⚠️ No valid assets to insert\n');
        }
      } else {
        console.log('⚠️ No assets found in CSV\n');
      }

      console.log('🎉 Database seeding completed successfully!');

    } catch (error) {
      console.error('❌ Error in seeder:', error.message);
      console.error('Stack trace:', error.stack);
      
      if (error.original) {
        console.error('SQL Error:', error.original.message || error.original);
      }
      
      throw error;
    }
  },

  async down(queryInterface, Sequelize) {
    try {
      console.log('🔄 Undoing seeders...');
      
      // Delete in reverse order
      await queryInterface.bulkDelete('AssetMasters', null, {});
      console.log('✅ Deleted assets');
      
      await queryInterface.bulkDelete('WarrantystatusMasters', null, {});
      console.log('✅ Deleted warranty statuses');
      
      await queryInterface.bulkDelete('AssetconditionMasters', null, {});
      console.log('✅ Deleted asset conditions');
      
      await queryInterface.bulkDelete('AssetstatusMasters', null, {});
      console.log('✅ Deleted asset statuses');
      
      await queryInterface.bulkDelete('EmployeeMasters', null, {});
      console.log('✅ Deleted employees');
      
      await queryInterface.bulkDelete('DesignationMasters', null, {});
      console.log('✅ Deleted designations');
      
      await queryInterface.bulkDelete('DepartmentMasters', null, {});
      console.log('✅ Deleted departments');
      
      await queryInterface.bulkDelete('LocationMasters', null, {});
      console.log('✅ Deleted locations');
      
      console.log('🎉 Undo completed successfully!');
    } catch (error) {
      console.error('❌ Error in undo:', error.message);
      throw error;
    }
  }
};