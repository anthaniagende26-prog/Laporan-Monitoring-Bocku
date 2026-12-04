import { OperationalRecord, OperationalStatus } from "@/types/monitoring";
import { computeOperationalStatus } from "@/utils/format";

function escapeCsvCell(value: string | number): string {
  const str = String(value ?? "");
  if (/[",\n\r;]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportOperationalToCsv(
  records: OperationalRecord[],
  filename = "laporan-operasional-bocku.csv"
): void {
  const headers = [
    "Tanggal",
    "Divisi/Cabang",
    "Item/Program",
    "Target",
    "Realisasi",
    "Status",
    "Catatan",
  ];

  const rows = records.map((r) => [
    escapeCsvCell(r.tanggal),
    escapeCsvCell(r.divisi),
    escapeCsvCell(r.itemProgram),
    escapeCsvCell(r.target),
    escapeCsvCell(r.realisasi),
    escapeCsvCell(r.status),
    escapeCsvCell(r.catatan ?? ""),
  ]);

  const csvContent =
    "\uFEFF" +
    [headers.join(","), ...rows.map((row) => row.join(","))].join("\r\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadCsvTemplate(): void {
  const sample: OperationalRecord[] = [
    {
      id: "tpl-1",
      tanggal: "2026-12-01",
      divisi: "Marketing Support",
      itemProgram: "Kampanye Media Sosial Q4",
      target: 500,
      realisasi: 520,
      status: "Tercapai",
      catatan: "Contoh baris import CSV",
    },
    {
      id: "tpl-2",
      tanggal: "2026-12-02",
      divisi: "Operasional Jakarta",
      itemProgram: "Pengiriman Paket Reguler",
      target: 1000,
      realisasi: 880,
      status: "Mendekati Target",
      catatan: "",
    },
  ];
  exportOperationalToCsv(sample, "template-import-bocku.csv");
}

function parseCsvLine(line: string, delimiter: string): string[] {
  const result: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === delimiter && !inQuotes) {
      result.push(current.trim());
      current = "";
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

function normalizeStatus(
  raw: string | undefined,
  target: number,
  realisasi: number
): OperationalStatus {
  const cleaned = (raw ?? "").trim().toLowerCase();
  if (cleaned === "tercapai") return "Tercapai";
  if (cleaned === "mendekati target" || cleaned === "mendekati") {
    return "Mendekati Target";
  }
  if (cleaned === "perlu evaluasi" || cleaned === "evaluasi") {
    return "Perlu Evaluasi";
  }
  return computeOperationalStatus(target, realisasi);
}

function normalizeDate(raw: string): string {
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  // Support DD/MM/YYYY or DD-MM-YYYY
  const dmy = trimmed.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (dmy) {
    const [, d, m, y] = dmy;
    return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
  }
  return new Date().toISOString().slice(0, 10);
}

export interface CsvImportResult {
  records: OperationalRecord[];
  skippedRows: number;
}

export function parseOperationalCsv(csvText: string): CsvImportResult {
  const cleanText = csvText.replace(/^\uFEFF/, "").trim();
  if (!cleanText) {
    return { records: [], skippedRows: 0 };
  }

  const lines = cleanText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { records: [], skippedRows: 0 };
  }

  // Detect delimiter (comma or semicolon, common in Indonesian Excel exports)
  const firstLine = lines[0];
  const commaCount = (firstLine.match(/,/g) ?? []).length;
  const semiCount = (firstLine.match(/;/g) ?? []).length;
  const delimiter = semiCount > commaCount ? ";" : ",";

  const firstCells = parseCsvLine(firstLine, delimiter).map((c) =>
    c.toLowerCase()
  );
  const hasHeader =
    firstCells.some((c) => c.includes("tanggal")) ||
    firstCells.some((c) => c.includes("divisi")) ||
    firstCells.some((c) => c.includes("target"));

  const dataLines = hasHeader ? lines.slice(1) : lines;
  const records: OperationalRecord[] = [];
  let skippedRows = 0;

  dataLines.forEach((line, idx) => {
    const cells = parseCsvLine(line, delimiter);
    if (cells.length < 5) {
      skippedRows++;
      return;
    }

    const tanggal = normalizeDate(cells[0] ?? "");
    const divisi = (cells[1] ?? "").trim();
    const itemProgram = (cells[2] ?? "").trim();
    const target = Number(String(cells[3] ?? "0").replace(/[^0-9.-]/g, ""));
    const realisasi = Number(String(cells[4] ?? "0").replace(/[^0-9.-]/g, ""));

    if (
      !divisi ||
      !itemProgram ||
      Number.isNaN(target) ||
      Number.isNaN(realisasi)
    ) {
      skippedRows++;
      return;
    }

    const status = normalizeStatus(cells[5], target, realisasi);
    const catatan = (cells[6] ?? "").trim();

    records.push({
      id: `csv-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      tanggal,
      divisi,
      itemProgram,
      target: Math.max(0, target),
      realisasi: Math.max(0, realisasi),
      status,
      catatan: catatan || undefined,
    });
  });

  return { records, skippedRows };
}
