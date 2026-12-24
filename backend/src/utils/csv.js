/**
 * Neutralize spreadsheet formula injection (=, +, -, @, tab, CR) and RFC 4180 quote cells.
 */
function escapeCsvCell(value) {
  let str = value === null || value === undefined ? '' : String(value);
  if (/^[=+\-@\t\r]/.test(str)) {
    str = `'${str}`;
  }
  const escaped = str.replace(/"/g, '""');
  return `"${escaped}"`;
}

function inquiriesToCsv(rows) {
  const headers = [
    'ID',
    'Name',
    'Mobile',
    'Work Type',
    'Location',
    'Message',
    'Status',
    'Created At',
    'Read At',
  ];

  const lines = [headers.map(escapeCsvCell).join(',')];

  for (const row of rows) {
    lines.push(
      [
        row.id,
        row.name,
        row.mobile,
        row.work_type,
        row.location,
        row.message || '',
        row.is_read ? 'Read' : 'Unread',
        row.created_at ? new Date(row.created_at).toISOString() : '',
        row.read_at ? new Date(row.read_at).toISOString() : '',
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }

  return `\uFEFF${lines.join('\r\n')}`;
}

module.exports = { escapeCsvCell, inquiriesToCsv };
