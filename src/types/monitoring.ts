export type OperationalStatus =
  | "Tercapai"
  | "Mendekati Target"
  | "Perlu Evaluasi";

export interface OperationalRecord {
  id: string;
  tanggal: string; // YYYY-MM-DD
  divisi: string;
  itemProgram: string;
  target: number;
  realisasi: number;
  status: OperationalStatus;
  catatan?: string;
}

export type PdcaStatus = "Open" | "In Progress" | "Completed";

export interface PdcaRecord {
  id: string;
  tanggal: string; // YYYY-MM-DD
  divisi: string;
  judulKendala: string;
  pic: string;
  plan: string;
  doStep: string;
  check: string;
  act: string;
  status: PdcaStatus;
}

export type ChartGranularity = "monthly" | "weekly";
export type ChartType = "bar" | "line";

export type ActiveTab = "overview" | "operational" | "pdca";
