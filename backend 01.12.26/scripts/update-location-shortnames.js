const { sequelize } = require('../models');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');

async function updateLocationShortNames() {
  try {
    console.log('📂 Reading CSV file...');
    const results = [];
    const csvPath = path.join(__dirname, '../seeders/data/locations.csv');
    
    // Check if file exists
    if (!fs.existsSync(csvPath)) {
      console.error(`❌ CSV file not found: ${csvPath}`);
      process.exit(1);
    }
    
    fs.createReadStream(csvPath)
      .pipe(csv())
      .on('data', (data) => {
        results.push(data);
      })
      .on('end', async () => {
        console.log(`✅ Read ${results.length} records from CSV`);
        
        if (results.length === 0) {
          console.log('⚠️ No records found in CSV');
          process.exit(0);
        }

        // Log first row to see structure
        const firstRow = results[0];
        console.log('📋 Sample data:', firstRow);
        
        // Get the actual column names (they might have quotes in the key)
        const keys = Object.keys(firstRow);
        console.log('📋 Column keys:', keys);
        
        // Find the correct column names
        const nameKey = keys.find(k => k.includes('locationName') || k.includes('Location Name'));
        const shortKey = keys.find(k => k.includes('locationShortName') || k.includes('Short Name'));
        const codeKey = keys.find(k => k.includes('locationCode') || k.includes('Code'));
        
        console.log(`📍 Using column: "${nameKey}" for location name`);
        console.log(`📍 Using column: "${shortKey}" for short name`);
        
        if (!nameKey || !shortKey) {
          console.error('❌ Could not find required columns in CSV');
          console.log(`   Found columns: ${keys.join(', ')}`);
          process.exit(1);
        }

        let updatedCount = 0;
        let errorCount = 0;
        let notFoundCount = 0;
        
        for (const row of results) {
          const locationName = row[nameKey] ? row[nameKey].trim() : null;
          const shortName = row[shortKey] ? row[shortKey].trim() : null;
          
          if (!locationName) {
            console.log(`⚠️ Skipping row - no locationName found`);
            continue;
          }
          
          try {
            // First check if location exists
            const [exists] = await sequelize.query(
              `SELECT id FROM LocationMasters WHERE locationName = :name`,
              { 
                replacements: { name: locationName },
                type: sequelize.QueryTypes.SELECT
              }
            );
            
            if (exists && exists.length > 0) {
              await sequelize.query(
                `UPDATE LocationMasters 
                 SET locationShortName = :shortName 
                 WHERE locationName = :name`,
                {
                  replacements: {
                    shortName: shortName || null,
                    name: locationName
                  }
                }
              );
              updatedCount++;
              console.log(`✅ Updated: ${locationName} -> ${shortName || '(empty)'}`);
            } else {
              console.log(`⚠️ Location not found: ${locationName}`);
              notFoundCount++;
            }
          } catch (error) {
            errorCount++;
            console.error(`❌ Error updating ${locationName}:`, error.message);
          }
        }
        
        console.log(`\n📊 Summary:`);
        console.log(`   ✅ Updated: ${updatedCount}`);
        console.log(`   ❌ Errors: ${errorCount}`);
        console.log(`   ⚠️ Not Found: ${notFoundCount}`);
        console.log(`   📝 Total: ${results.length}`);
        
        process.exit(0);
      });
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

updateLocationShortNames();