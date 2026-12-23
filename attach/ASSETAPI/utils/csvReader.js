const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');

async function readCSV(fileName, delimiter = ',') {
  return new Promise((resolve, reject) => {
    const projectRoot = path.resolve(__dirname, '..');
    const filePath = path.join(projectRoot, 'seeders', 'data', fileName);
    
    console.log(`📂 Reading CSV: ${filePath}`);
    
    if (!fs.existsSync(filePath)) {
      reject(new Error(`CSV file not found: ${filePath}`));
      return;
    }

    const results = [];
    let rowCount = 0;
    
    fs.createReadStream(filePath)
      .pipe(csv({
        separator: delimiter,
        mapHeaders: ({ header }) => header.trim(),
        mapValues: ({ value }) => value ? value.trim() : ''
      }))
      .on('data', (data) => {
        // Skip empty rows
        if (Object.values(data).some(v => v && v.trim())) {
          results.push(data);
          rowCount++;
        }
      })
      .on('end', () => {
        console.log(`✅ Read ${rowCount} records from ${fileName}`);
        resolve(results);
      })
      .on('error', (error) => {
        reject(error);
      });
  });
}

function convertTypes(data, typeMap = {}) {
  return data.map(row => {
    const converted = {};
    for (const [key, value] of Object.entries(row)) {
      if (value === '' || value === null || value === undefined) {
        converted[key] = null;
      } else if (typeMap[key]) {
        converted[key] = typeMap[key](value);
      } else if (value.toLowerCase() === 'true' || value.toLowerCase() === 'false') {
        converted[key] = value.toLowerCase() === 'true';
      } else if (!isNaN(value) && value !== '') {
        converted[key] = parseFloat(value);
      } else {
        converted[key] = value;
      }
    }
    return converted;
  });
}

function addTimestamps(data) {
  const now = new Date();
  return data.map(row => ({
    ...row,
    createdAt: row.createdAt || now,
    updatedAt: row.updatedAt || now
  }));
}

module.exports = { readCSV, convertTypes, addTimestamps };