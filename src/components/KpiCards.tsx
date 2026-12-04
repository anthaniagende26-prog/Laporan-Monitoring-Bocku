"use client";

import {
  Target,
  TrendingUp,
  CheckCircle2,
  ClipboardList,
} from "lucide-react";
import { OperationalRecord, PdcaRecord } from "@/types/monitoring";
import {
  computeAchievementPercent,
  formatNumber,
  formatPercent,
} from "@/utils/format";

interface KpiCardsProps {
  operationalRecords: OperationalRecord[];
  pdcaRecords: PdcaRecord[];
}

export default function KpiCards({
  operationalRecords,
  pdcaRecords,
}: KpiCardsProps) {
  const totalTarget = operationalRecords.reduce(
    (sum, item) => sum + item.target,
    0
  );
  const totalRealisasi = operationalRecords.reduce(
    (sum, item) => sum + item.realisasi,
    0
  );
  const achievementPct = computeAchievementPercent(
    totalTarget,
    totalRealisasi
  );

  const activePdcaCount = pdcaRecords.filter(
    (item) => item.status === "Open" || item.status === "In Progress"
  ).length;
  const completedPdcaCount = pdcaRecords.filter(
    (item) => item.status === "Completed"
  ).length;

  const isOnTrack = achievementPct >= 100;
  const isNearTarget = achievementPct >= 80 && achievementPct < 100;

  return (
    <section
      aria-label="Ringkasan KPI"
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {/* Target Periode */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Target Periode
            </p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {formatNumber(totalTarget)}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Target className="h-5 w-5" />
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Akumulasi dari{" "}
          <span className="font-semibold text-slate-700">
            {operationalRecords.length}
          </span>{" "}
          item laporan terfilter
        </p>
      </div>

      {/* Realisasi Aktual */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Realisasi Aktual
            </p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {formatNumber(totalRealisasi)}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <TrendingUp className="h-5 w-5" />
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Selisih:{" "}
          <span
            className={`font-semibold ${
              totalRealisasi - totalTarget >= 0
                ? "text-emerald-600"
                : "text-rose-600"
            }`}
          >
            {totalRealisasi - totalTarget >= 0 ? "+" : ""}
            {formatNumber(totalRealisasi - totalTarget)}
          </span>{" "}
          terhadap target
        </p>
      </div>

      {/* Persentase Pencapaian */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Persentase Pencapaian
            </p>
            <div className="mt-2 flex items-baseline gap-2">
              <p className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                {formatPercent(achievementPct)}
              </p>
              <span
                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  isOnTrack
                    ? "bg-emerald-50 text-emerald-700"
                    : isNearTarget
                      ? "bg-amber-50 text-amber-700"
                      : "bg-rose-50 text-rose-700"
                }`}
              >
                {isOnTrack
                  ? "Tercapai"
                  : isNearTarget
                    ? "Mendekati"
                    : "Perlu Evaluasi"}
              </span>
            </div>
          </div>
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl ${
              isOnTrack
                ? "bg-emerald-50 text-emerald-600"
                : isNearTarget
                  ? "bg-amber-50 text-amber-600"
                  : "bg-rose-50 text-rose-600"
            }`}
          >
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>
        <div className="mt-3">
          <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                isOnTrack
                  ? "bg-emerald-500"
                  : isNearTarget
                    ? "bg-amber-500"
                    : "bg-rose-500"
              }`}
              style={{ width: `${Math.min(achievementPct, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Action Plan PDCA Aktif */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs transition-shadow hover:shadow-sm">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
              Action Plan PDCA Aktif
            </p>
            <p className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {activePdcaCount}
            </p>
          </div>
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
            <ClipboardList className="h-5 w-5" />
          </div>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          <span className="font-semibold text-slate-700">
            {completedPdcaCount}
          </span>{" "}
          siklus selesai dari total{" "}
          <span className="font-semibold text-slate-700">
            {pdcaRecords.length}
          </span>{" "}
          catatan PDCA
        </p>
      </div>
    </section>
  );
}
