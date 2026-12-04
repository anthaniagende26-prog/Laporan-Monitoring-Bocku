"use client";

import { useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard,
  Table2,
  RefreshCw,
  RotateCcw,
  Activity,
} from "lucide-react";
import {
  ActiveTab,
  OperationalRecord,
  PdcaRecord,
} from "@/types/monitoring";
import {
  DIVISI_OPTIONS,
  INITIAL_OPERATIONAL_DATA,
  INITIAL_PDCA_DATA,
} from "@/data/dummyData";
import { getMonthKey } from "@/utils/format";
import KpiCards from "@/components/KpiCards";
import TargetRealizationChart from "@/components/TargetRealizationChart";
import OperationalTable from "@/components/OperationalTable";
import PdcaModule from "@/components/PdcaModule";

const STORAGE_KEY_OPERATIONAL = "bocku_operational_records_v1";
const STORAGE_KEY_PDCA = "bocku_pdca_records_v1";

export default function DashboardClient() {
  const [operationalRecords, setOperationalRecords] = useState<
    OperationalRecord[]
  >(INITIAL_OPERATIONAL_DATA);
  const [pdcaRecords, setPdcaRecords] =
    useState<PdcaRecord[]>(INITIAL_PDCA_DATA);
  const [isHydrated, setIsHydrated] = useState(false);

  const [activeTab, setActiveTab] = useState<ActiveTab>("overview");
  const [chartDivision, setChartDivision] = useState("ALL");
  const [chartPeriod, setChartPeriod] = useState("ALL");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Load persisted data from localStorage on client mount
  useEffect(() => {
    try {
      const savedOp = localStorage.getItem(STORAGE_KEY_OPERATIONAL);
      if (savedOp) {
        const parsed = JSON.parse(savedOp) as OperationalRecord[];
        if (Array.isArray(parsed)) {
          setOperationalRecords(parsed);
        }
      }

      const savedPdca = localStorage.getItem(STORAGE_KEY_PDCA);
      if (savedPdca) {
        const parsed = JSON.parse(savedPdca) as PdcaRecord[];
        if (Array.isArray(parsed)) {
          setPdcaRecords(parsed);
        }
      }
    } catch {
      // Fallback silently to initial dummy data if localStorage is corrupted
    } finally {
      setIsHydrated(true);
    }
  }, []);

  // Persist operational records
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(
        STORAGE_KEY_OPERATIONAL,
        JSON.stringify(operationalRecords)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [operationalRecords, isHydrated]);

  // Persist PDCA records
  useEffect(() => {
    if (!isHydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY_PDCA, JSON.stringify(pdcaRecords));
    } catch {
      // Ignore storage quota errors
    }
  }, [pdcaRecords, isHydrated]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  const divisions = useMemo(() => {
    const set = new Set<string>(DIVISI_OPTIONS);
    operationalRecords.forEach((r) => set.add(r.divisi));
    pdcaRecords.forEach((r) => set.add(r.divisi));
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [operationalRecords, pdcaRecords]);

  const availableMonths = useMemo(() => {
    const set = new Set<string>();
    operationalRecords.forEach((r) => {
      if (r.tanggal) set.add(getMonthKey(r.tanggal));
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [operationalRecords]);

  const filteredOperationalForChartAndKpi = useMemo(() => {
    return operationalRecords.filter((rec) => {
      if (chartDivision !== "ALL" && rec.divisi !== chartDivision) {
        return false;
      }
      if (
        chartPeriod !== "ALL" &&
        getMonthKey(rec.tanggal) !== chartPeriod
      ) {
        return false;
      }
      return true;
    });
  }, [operationalRecords, chartDivision, chartPeriod]);

  const filteredPdcaForKpi = useMemo(() => {
    if (chartDivision === "ALL") return pdcaRecords;
    return pdcaRecords.filter((rec) => rec.divisi === chartDivision);
  }, [pdcaRecords, chartDivision]);

  // CRUD Handlers - Operational
  const handleAddOperational = (record: Omit<OperationalRecord, "id">) => {
    const newRecord: OperationalRecord = {
      ...record,
      id: `op-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setOperationalRecords((prev) => [newRecord, ...prev]);
    showToast("Data laporan baru berhasil ditambahkan.");
  };

  const handleUpdateOperational = (updated: OperationalRecord) => {
    setOperationalRecords((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
    showToast("Data laporan berhasil diperbarui.");
  };

  const handleDeleteOperational = (id: string) => {
    setOperationalRecords((prev) => prev.filter((item) => item.id !== id));
    showToast("Data laporan telah dihapus.");
  };

  const handleImportManyOperational = (imported: OperationalRecord[]) => {
    setOperationalRecords((prev) => [...imported, ...prev]);
  };

  // CRUD Handlers - PDCA
  const handleAddPdca = (record: Omit<PdcaRecord, "id">) => {
    const newRecord: PdcaRecord = {
      ...record,
      id: `pdca-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setPdcaRecords((prev) => [newRecord, ...prev]);
    showToast("Catatan PDCA baru berhasil disimpan.");
  };

  const handleUpdatePdca = (updated: PdcaRecord) => {
    setPdcaRecords((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
    showToast("Catatan PDCA berhasil diperbarui.");
  };

  const handleDeletePdca = (id: string) => {
    setPdcaRecords((prev) => prev.filter((item) => item.id !== id));
    showToast("Catatan PDCA telah dihapus.");
  };

  const handleResetDummy = () => {
    setOperationalRecords(INITIAL_OPERATIONAL_DATA);
    setPdcaRecords(INITIAL_PDCA_DATA);
    setChartDivision("ALL");
    setChartPeriod("ALL");
    try {
      localStorage.setItem(
        STORAGE_KEY_OPERATIONAL,
        JSON.stringify(INITIAL_OPERATIONAL_DATA)
      );
      localStorage.setItem(
        STORAGE_KEY_PDCA,
        JSON.stringify(INITIAL_PDCA_DATA)
      );
    } catch {
      // Ignore
    }
    showToast("Data berhasil di-reset ke data contoh (Dummy).");
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3.5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs">
                <Activity className="h-5 w-5" />
              </div>
              <div>
                <h1 className="text-base font-bold tracking-tight text-slate-900 sm:text-lg">
                  Laporan Monitoring Bocku
                </h1>
                <p className="text-[11px] font-medium text-slate-500">
                  PDCA &amp; Operational Monitoring Dashboard
                </p>
              </div>
            </div>

            {/* Mobile Reset Button */}
            <button
              type="button"
              onClick={handleResetDummy}
              title="Reset ke Data Contoh (Dummy)"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 lg:hidden"
            >
              <RotateCcw className="h-3.5 w-3.5 text-amber-600" />
              <span className="hidden sm:inline">Reset Dummy</span>
            </button>
          </div>

          {/* Navigation Tabs & Desktop Reset */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav
              aria-label="Navigasi Utama"
              className="flex items-center gap-1 rounded-xl border border-slate-200/80 bg-slate-100/80 p-1"
            >
              <button
                type="button"
                onClick={() => setActiveTab("overview")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === "overview"
                    ? "bg-white text-indigo-600 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                Ringkasan
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("operational")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === "operational"
                    ? "bg-white text-indigo-600 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <Table2 className="h-3.5 w-3.5" />
                Data Operasional
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("pdca")}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeTab === "pdca"
                    ? "bg-white text-indigo-600 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Siklus PDCA
              </button>
            </nav>

            <button
              type="button"
              onClick={handleResetDummy}
              className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-2xs transition hover:border-amber-300 hover:bg-amber-50/60 lg:inline-flex"
            >
              <RotateCcw className="h-3.5 w-3.5 text-amber-600" />
              Reset ke Data Contoh (Dummy)
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        {/* Toast notification */}
        {toastMessage && (
          <div
            role="status"
            className="fixed right-4 bottom-4 z-50 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-lg"
          >
            {toastMessage}
          </div>
        )}

        {/* KPI Cards always visible on Overview, and also shown on Operational/PDCA for context */}
        <KpiCards
          operationalRecords={filteredOperationalForChartAndKpi}
          pdcaRecords={filteredPdcaForKpi}
        />

        {activeTab === "overview" && (
          <>
            <TargetRealizationChart
              records={filteredOperationalForChartAndKpi}
              selectedDivision={chartDivision}
              onDivisionChange={setChartDivision}
              selectedPeriod={chartPeriod}
              onPeriodChange={setChartPeriod}
              divisions={divisions}
              availableMonths={availableMonths}
            />

            <OperationalTable
              records={operationalRecords}
              onAdd={handleAddOperational}
              onUpdate={handleUpdateOperational}
              onDelete={handleDeleteOperational}
              onImportMany={handleImportManyOperational}
              divisions={divisions}
            />

            <PdcaModule
              records={pdcaRecords}
              onAdd={handleAddPdca}
              onUpdate={handleUpdatePdca}
              onDelete={handleDeletePdca}
              divisions={divisions}
            />
          </>
        )}

        {activeTab === "operational" && (
          <OperationalTable
            records={operationalRecords}
            onAdd={handleAddOperational}
            onUpdate={handleUpdateOperational}
            onDelete={handleDeleteOperational}
            onImportMany={handleImportManyOperational}
            divisions={divisions}
          />
        )}

        {activeTab === "pdca" && (
          <PdcaModule
            records={pdcaRecords}
            onAdd={handleAddPdca}
            onUpdate={handleUpdatePdca}
            onDelete={handleDeletePdca}
            divisions={divisions}
          />
        )}
      </main>

      <footer className="mt-8 border-t border-slate-200/80 bg-white py-5">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p>
            <strong className="font-semibold text-slate-700">
              Laporan Monitoring Bocku
            </strong>{" "}
            &mdash; PDCA &amp; Operational Monitoring Dashboard
          </p>
          <p>
            Data tersimpan otomatis di browser (<code>localStorage</code>).
          </p>
        </div>
      </footer>
    </div>
  );
}
