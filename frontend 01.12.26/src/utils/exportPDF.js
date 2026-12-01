/**
 * Export a set of rows to PDF via browser print dialog
 * @param {Object} config
 *   - title: Report title
 *   - columns: Array of { key, label }
 *   - rows: Array of data objects
 *   - subtitle: Optional subtitle
 */
export function exportToPDF({ title, columns, rows, subtitle = '' }) {
  if (!rows || rows.length === 0) {
    alert('No data to export');
    return;
  }

  const printWindow = window.open('', '_blank', 'width=1000,height=700');

  const headerRow = columns
    .map((c) => `<th>${c.label}</th>`)
    .join('');

  const bodyRows = rows
    .map((row) => {
      const cells = columns
        .map((c) => `<td>${row[c.key] ?? '—'}</td>`)
        .join('');
      return `<tr>${cells}</tr>`;
    })
    .join('');

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>${title}</title>
        <style>
          * { box-sizing: border-box; }
          body {
            font-family: 'Segoe UI', Arial, sans-serif;
            padding: 20px;
            color: #0f172a;
            font-size: 11px;
          }
          h1 { font-size: 20px; margin: 0 0 4px; }
          .subtitle { color: #64748b; font-size: 11px; margin-bottom: 16px; }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 12px;
          }
          thead { background: #f1f5f9; }
          th {
            text-align: left;
            padding: 8px 10px;
            border: 1px solid #cbd5e1;
            font-weight: 700;
            color: #1e293b;
            font-size: 11px;
          }
          td {
            padding: 7px 10px;
            border: 1px solid #e2e8f0;
            color: #334155;
            font-size: 10.5px;
          }
          tr:nth-child(even) td { background: #f8fafc; }
          .footer {
            margin-top: 16px;
            padding-top: 8px;
            border-top: 1px solid #e2e8f0;
            font-size: 9px;
            color: #94a3b8;
            text-align: center;
          }
          @media print {
            body { padding: 8px; }
            thead { display: table-header-group; }
            tr { page-break-inside: avoid; }
          }
        </style>
      </head>
      <body>
        <h1>${title}</h1>
        <div class="subtitle">
          ${subtitle ? `${subtitle} · ` : ''}
          ${rows.length} record(s) · Generated on ${new Date().toLocaleString('en-IN')}
        </div>
        <table>
          <thead><tr>${headerRow}</tr></thead>
          <tbody>${bodyRows}</tbody>
        </table>
        <div class="footer">
          Asset Management System · Generated on ${new Date().toLocaleString('en-IN')}
        </div>
      </body>
    </html>
  `);

  printWindow.document.close();

  setTimeout(() => {
    printWindow.focus();
    printWindow.print();
  }, 500);
}