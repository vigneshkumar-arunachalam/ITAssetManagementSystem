import * as XLSX from 'xlsx';

/**
 * Export an array of objects to Excel
 * @param {Array} data - Array of row objects
 * @param {String} fileName - Output file name (without extension)
 * @param {String} sheetName - Sheet tab name
 */
export function exportToExcel(data, fileName = 'report', sheetName = 'Sheet1') {
  if (!data || data.length === 0) {
    alert('No data to export');
    return;
  }

  // Create worksheet from JSON
  const worksheet = XLSX.utils.json_to_sheet(data);

  // Auto-size columns
  const columnWidths = Object.keys(data[0]).map((key) => {
    const maxLen = Math.max(
      key.length,
      ...data.map((row) => String(row[key] ?? '').length)
    );
    return { wch: Math.min(maxLen + 2, 50) };
  });
  worksheet['!cols'] = columnWidths;

  // Create workbook
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

  // Write file
  XLSX.writeFile(workbook, `${fileName}_${getTimestamp()}.xlsx`);
}

function getTimestamp() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}`;
}