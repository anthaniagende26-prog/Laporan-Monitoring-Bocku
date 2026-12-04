import { OperationalStatus } from "@/types/monitoring";

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("id-ID").format(value);
}

export function formatPercent(value: number): string {
  return `${value.toFixed(1).replace(".", ",")}%`;
}

export function formatDateId(dateStr: string): string {
  if (!dateStr) return "-";
  const parsed = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsed);
}

export function computeAchievementPercent(
  target: number,
  realisasi: number
): number {
  if (target <= 0) return realisasi > 0 ? 100 : 0;
  return (realisasi / target) * 100;
}

export function computeOperationalStatus(
  target: number,
  realisasi: number
): OperationalStatus {
  const pct = computeAchievementPercent(target, realisasi);
  if (pct >= 100) return "Tercapai";
  if (pct >= 80) return "Mendekati Target";
  return "Perlu Evaluasi";
}

export function getMonthKey(dateStr: string): string {
  return dateStr.slice(0, 7); // YYYY-MM
}

export function formatMonthLabel(monthKey: string): string {
  const [year, month] = monthKey.split("-");
  if (!year || !month) return monthKey;
  const date = new Date(Number(year), Number(month) - 1, 1);
  return new Intl.DateTimeFormat("id-ID", {
    month: "short",
    year: "numeric",
  }).format(date);
}

export function getIsoWeekKey(dateStr: string): string {
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  const target = new Date(date.valueOf());
  const dayNr = (date.getDay() + 6) % 7;
  target.setDate(target.getDate() - dayNr + 3);
  const firstThursday = target.valueOf();
  target.setMonth(0, 1);
  if (target.getDay() !== 4) {
    target.setMonth(0, 1 + ((4 - target.getDay() + 7) % 7));
  }
  const weekNumber =
    1 + Math.ceil((firstThursday - target.valueOf()) / 604800000);
  const paddedWeek = String(weekNumber).padStart(2, "0");
  return `${date.getFullYear()}-W${paddedWeek}`;
}

export function formatWeekLabel(weekKey: string): string {
  const parts = weekKey.split("-W");
  if (parts.length !== 2) return weekKey;
  return `Mg ${parts[1]} (${parts[0]})`;
}
