"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { BarChart3, LineChart as LineChartIcon } from "lucide-react";
import {
  ChartGranularity,
  ChartType,
  OperationalRecord,
} from "@/types/monitoring";
import {
  formatMonthLabel,
  formatNumber,
  formatPercent,
  formatWeekLabel,
  getIsoWeekKey,
  getMonthKey,
} from "@/utils/format";

interface TargetRealizationChartProps {
  records: OperationalRecord[];
  selectedDivision: string;
  onDivisionChange: (division: string) => void;
  selectedPeriod: string;
  onPeriodChange: (period: string) => void;
  divisions: string[];
  availableMonths: string[];
}

interface ChartPoint {
  key: string;
  label: string;
  target: number;
  realisasi: number;
  pencapaian: number;
}

const emptySubscribe = () => () => {};

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: Array<{
    name: string;
    value: number;
    color: string;
    payload: ChartPoint;
  }>;
  label?: string;
}) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;

  return (
    <div className="rounded-xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur-xs">
      <p className="mb-1.5 text-xs font-bold text-slate-800">{label}</p>
      <div className="space-y-1 text-xs">
        {payload.map((entry) => (
          <div
            key={entry.name}
            className="flex items-center justify-between gap-4"
          >
            <span className="flex items-center gap-1.5 text-slate-600">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: entry.color }}
              />
              {entry.name}
            </span>
            <span className="font-semibold text-slate-900">
              {formatNumber(entry.value)}
            </span>
          </div>
        ))}
        {point && (
          <div className="mt-1.5 border-t border-slate-100 pt-1.5 flex items-center justify-between gap-4">
            <span className="text-slate-500">Pencapaian</span>
            <span
              className={`font-bold ${
                point.pencapaian >= 100
                  ? "text-emerald-600"
                  : point.pencapaian >= 80
                    ? "text-amber-600"
                    : "text-rose-600"
              }`}
            >
              {formatPercent(point.pencapaian)}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default function TargetRealizationChart({
  records,
  selectedDivision,
  onDivisionChange,
  selectedPeriod,
  onPeriodChange,
  divisions,
  availableMonths,
}: TargetRealizationChartProps) {
  const [granularity, setGranularity] = useState<ChartGranularity>("monthly");
  const [chartType, setChartType] = useState<ChartType>("bar");
  const isMounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const chartData = useMemo<ChartPoint[]>(() => {
    const grouped = new Map<
      string,
      { target: number; realisasi: number }
    >();

    records.forEach((rec) => {
      const key =
        granularity === "monthly"
          ? getMonthKey(rec.tanggal)
          : getIsoWeekKey(rec.tanggal);

      const current = grouped.get(key) ?? { target: 0, realisasi: 0 };
      current.target += rec.target;
      current.realisasi += rec.realisasi;
      grouped.set(key, current);
    });

    return Array.from(grouped.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, val]) => ({
        key,
        label:
          granularity === "monthly"
            ? formatMonthLabel(key)
            : formatWeekLabel(key),
        target: val.target,
        realisasi: val.realisasi,
        pencapaian: val.target > 0 ? (val.realisasi / val.target) * 100 : 0,
      }));
  }, [records, granularity]);

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">
            Perbandingan Target vs Realisasi
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Visualisasi capaian kinerja operasional secara{" "}
            {granularity === "monthly" ? "bulanan" : "mingguan"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Filter Divisi */}
          <select
            aria-label="Filter Divisi pada Grafik"
            value={selectedDivision}
            onChange={(e) => onDivisionChange(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 outline-none transition focus:border-indigo-500 focus:bg-white"
          >
            <option value="ALL">Semua Divisi / Cabang</option>
            {divisions.map((div) => (
              <option key={div} value={div}>
                {div}
              </option>
            ))}
          </select>

          {/* Filter Periode Bulan */}
          <select
            aria-label="Filter Periode Bulan"
            value={selectedPeriod}
            onChange={(e) => onPeriodChange(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 outline-none transition focus:border-indigo-500 focus:bg-white"
          >
            <option value="ALL">Semua Periode</option>
            {availableMonths.map((m) => (
              <option key={m} value={m}>
                {formatMonthLabel(m)}
              </option>
            ))}
          </select>

          {/* Toggle Bulanan / Mingguan */}
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setGranularity("monthly")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                granularity === "monthly"
                  ? "bg-white text-indigo-600 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Bulanan
            </button>
            <button
              type="button"
              onClick={() => setGranularity("weekly")}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                granularity === "weekly"
                  ? "bg-white text-indigo-600 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Mingguan
            </button>
          </div>

          {/* Toggle Bar / Line */}
          <div className="inline-flex rounded-xl border border-slate-200 bg-slate-50 p-0.5">
            <button
              type="button"
              onClick={() => setChartType("bar")}
              title="Grafik Batang"
              aria-label="Grafik Batang"
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                chartType === "bar"
                  ? "bg-white text-indigo-600 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Batang</span>
            </button>
            <button
              type="button"
              onClick={() => setChartType("line")}
              title="Grafik Garis"
              aria-label="Grafik Garis"
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                chartType === "line"
                  ? "bg-white text-indigo-600 shadow-xs"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <LineChartIcon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Garis</span>
            </button>
          </div>
        </div>
      </div>

      <div className="mt-5 h-72 w-full sm:h-80">
        {!isMounted ? (
          <div className="flex h-full items-center justify-center rounded-xl bg-slate-50 text-xs text-slate-400">
            Memuat grafik...
          </div>
        ) : chartData.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 text-center">
            <p className="text-sm font-medium text-slate-600">
              Tidak ada data untuk filter ini
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Ubah filter divisi/periode atau tambahkan data laporan baru.
            </p>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            {chartType === "bar" ? (
              <BarChart
                data={chartData}
                margin={{ top: 10, right: 12, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  axisLine={{ stroke: "#cbd5e1" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val: number) => formatNumber(val)}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                />
                <Bar
                  dataKey="target"
                  name="Target"
                  fill="#6366f1"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={44}
                />
                <Bar
                  dataKey="realisasi"
                  name="Realisasi"
                  fill="#10b981"
                  radius={[6, 6, 0, 0]}
                  maxBarSize={44}
                />
              </BarChart>
            ) : (
              <LineChart
                data={chartData}
                margin={{ top: 10, right: 12, left: 0, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  axisLine={{ stroke: "#cbd5e1" }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "#64748b" }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(val: number) => formatNumber(val)}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  wrapperStyle={{ fontSize: "12px", paddingTop: "8px" }}
                />
                <Line
                  type="monotone"
                  dataKey="target"
                  name="Target"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "#6366f1" }}
                  activeDot={{ r: 6 }}
                />
                <Line
                  type="monotone"
                  dataKey="realisasi"
                  name="Realisasi"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  dot={{ r: 4, fill: "#10b981" }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            )}
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
