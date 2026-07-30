import * as XLSX from "xlsx";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

function downloadBlob(filename: string, blob: Blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportCsv(
  filename: string,
  headers: string[],
  rows: (string | number)[][]
) {
  const escape = (value: string | number) => {
    const str = String(value);
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const content = [headers, ...rows]
    .map((row) => row.map(escape).join(","))
    .join("\n");

  downloadBlob(
    filename.endsWith(".csv") ? filename : `${filename}.csv`,
    new Blob([content], { type: "text/csv;charset=utf-8;" })
  );
}

export function exportExcel(
  filename: string,
  sheetName: string,
  headers: string[],
  rows: (string | number)[][]
) {
  exportExcelWorkbook(filename, [{ name: sheetName, headers, rows }]);
}

export type ExcelSheet = {
  name: string;
  headers: string[];
  rows: (string | number | boolean | null | undefined)[][];
};

/** Multi-sheet workbook. Cell values are written as-is (no currency/date reformatting). */
export function exportExcelWorkbook(filename: string, sheets: ExcelSheet[]) {
  const workbook = XLSX.utils.book_new();
  const usedNames = new Set<string>();

  for (const sheet of sheets) {
    let name = sheet.name.slice(0, 31) || "Sheet";
    let suffix = 1;
    while (usedNames.has(name)) {
      const base = sheet.name.slice(0, Math.max(1, 31 - String(suffix).length - 1));
      name = `${base}_${suffix}`;
      suffix += 1;
    }
    usedNames.add(name);

    const normalized = sheet.rows.map((row) =>
      row.map((cell) => {
        if (cell === null || cell === undefined) return "";
        return cell;
      })
    );
    const worksheet = XLSX.utils.aoa_to_sheet([sheet.headers, ...normalized]);
    XLSX.utils.book_append_sheet(workbook, worksheet, name);
  }

  XLSX.writeFile(
    workbook,
    filename.endsWith(".xlsx") ? filename : `${filename}.xlsx`
  );
}

export function exportPdf(
  filename: string,
  title: string,
  headers: string[],
  rows: (string | number)[][]
) {
  const doc = new jsPDF({ orientation: "landscape" });
  doc.setFontSize(14);
  doc.text(title, 14, 16);
  autoTable(doc, {
    startY: 22,
    head: [headers],
    body: rows.map((row) => row.map(String)),
    styles: { fontSize: 8 },
    headStyles: { fillColor: [5, 150, 105] },
  });
  doc.save(filename.endsWith(".pdf") ? filename : `${filename}.pdf`);
}
