import * as XLSX from 'xlsx';

export function exportRowsToExcel(
  rows: Record<string, string | number | boolean>[],
  sheetName: string,
  fileName: string,
): void {
  const safeRows = rows.length > 0 ? rows : [{ Informasi: 'Tidak ada data untuk diekspor' }];
  const worksheet = XLSX.utils.json_to_sheet(safeRows);
  const keys = Object.keys(safeRows[0]);
  worksheet['!cols'] = keys.map((key) => {
    const maxContent = safeRows.reduce((max, row) => {
      const value = String(row[key] ?? '');
      return Math.max(max, value.length);
    }, key.length);
    return { wch: Math.min(Math.max(maxContent + 3, 12), 48) };
  });

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetName.slice(0, 31));
  XLSX.writeFile(workbook, fileName.endsWith('.xlsx') ? fileName : `${fileName}.xlsx`);
}
