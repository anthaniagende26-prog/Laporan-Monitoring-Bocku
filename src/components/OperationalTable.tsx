"use client";

import { useMemo, useRef, useState } from "react";
import {
  Plus,
  Search,
  Download,
  Upload,
  Pencil,
  Trash2,
  X,
  FileSpreadsheet,
} from "lucide-react";
import {
  OperationalRecord,
  OperationalStatus,
} from "@/types/monitoring";
import {
  computeAchievementPercent,
  computeOperationalStatus,
  formatDateId,
  formatNumber,
  formatPercent,
} from "@/utils/format";
import {
  downloadCsvTemplate,
  exportOperationalToCsv,
  parseOperationalCsv,
} from "@/utils/csv";
import { DIVISI_OPTIONS } from "@/data/dummyData";

interface OperationalTableProps {
  records: OperationalRecord[];
  onAdd: (record: Omit<OperationalRecord, "id">) => void;
  onUpdate: (record: OperationalRecord) => void;
  onDelete: (id: string) => void;
  onImportMany: (records: OperationalRecord[]) => void;
  divisions: string[];
}

interface FormState {
  tanggal: string;
  divisi: string;
  itemProgram: string;
  target: string;
  realisasi: string;
  status: OperationalStatus;
  catatan: string;
}

const STATUS_BADGE_MAP: Record<OperationalStatus, string> = {
  Tercapai: "bg-emerald-50 text-emerald-700 border-emerald-200",
  "Mendekati Target": "bg-amber-50 text-amber-700 border-amber-200",
  "Perlu Evaluasi": "bg-rose-50 text-rose-700 border-rose-200",
};

function createEmptyForm(): FormState {
  return {
    tanggal: new Date().toISOString().slice(0, 10),
    divisi: DIVISI_OPTIONS[0],
    itemProgram: "",
    target: "",
    realisasi: "",
    status: "Mendekati Target",
    catatan: "",
  };
}

export default function OperationalTable({
  records,
  onAdd,
  onUpdate,
  onDelete,
  onImportMany,
  divisions,
}: OperationalTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [divisionFilter, setDivisionFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | OperationalStatus>(
    "ALL"
  );

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(createEmptyForm);
  const [formError, setFormError] = useState("");
  const [autoStatus, setAutoStatus] = useState(true);

  const [importNotice, setImportNotice] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredRecords = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return records
      .filter((rec) => {
        if (divisionFilter !== "ALL" && rec.divisi !== divisionFilter) {
          return false;
        }
        if (statusFilter !== "ALL" && rec.status !== statusFilter) {
          return false;
        }
        if (query) {
          const matchText =
            rec.itemProgram.toLowerCase().includes(query) ||
            rec.divisi.toLowerCase().includes(query) ||
            (rec.catatan ?? "").toLowerCase().includes(query);
          if (!matchText) return false;
        }
        return true;
      })
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  }, [records, searchQuery, divisionFilter, statusFilter]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(createEmptyForm());
    setAutoStatus(true);
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (rec: OperationalRecord) => {
    setEditingId(rec.id);
    setForm({
      tanggal: rec.tanggal,
      divisi: rec.divisi,
      itemProgram: rec.itemProgram,
      target: String(rec.target),
      realisasi: String(rec.realisasi),
      status: rec.status,
      catatan: rec.catatan ?? "",
    });
    setAutoStatus(false);
    setFormError("");
    setIsModalOpen(true);
  };

  const handleNumericChange = (
    field: "target" | "realisasi",
    value: string
  ) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value };
      if (autoStatus) {
        const t = Number(next.target) || 0;
        const r = Number(next.realisasi) || 0;
        next.status = computeOperationalStatus(t, r);
      }
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetNum = Number(form.target);
    const realisasiNum = Number(form.realisasi);

    if (!form.tanggal || !form.divisi.trim() || !form.itemProgram.trim()) {
      setFormError("Tanggal, Divisi/Cabang, dan Item/Program wajib diisi.");
      return;
    }
    if (
      Number.isNaN(targetNum) ||
      Number.isNaN(realisasiNum) ||
      targetNum < 0 ||
      realisasiNum < 0
    ) {
      setFormError("Target dan Realisasi harus berupa angka >= 0.");
      return;
    }

    const payload = {
      tanggal: form.tanggal,
      divisi: form.divisi.trim(),
      itemProgram: form.itemProgram.trim(),
      target: targetNum,
      realisasi: realisasiNum,
      status: form.status,
      catatan: form.catatan.trim() || undefined,
    };

    if (editingId) {
      onUpdate({ id: editingId, ...payload });
    } else {
      onAdd(payload);
    }
    setIsModalOpen(false);
  };

  const handleCsvUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const { records: imported, skippedRows } = parseOperationalCsv(text);
      if (imported.length === 0) {
        setImportNotice({
          type: "error",
          message:
            "Tidak ada baris valid yang ditemukan. Pastikan format CSV sesuai template (Tanggal, Divisi/Cabang, Item/Program, Target, Realisasi).",
        });
      } else {
        onImportMany(imported);
        setImportNotice({
          type: "success",
          message: `Berhasil mengimpor ${imported.length} data laporan${
            skippedRows > 0 ? ` (${skippedRows} baris dilewati)` : ""
          }.`,
        });
      }
    } catch {
      setImportNotice({
        type: "error",
        message: "Gagal membaca file CSV. Pastikan file berformat teks CSV.",
      });
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
      {/* Header & Action Toolbar */}
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">
            Data Operasional & Penjualan
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Kelola laporan target & realisasi, filter data, serta import/export
            CSV untuk Excel
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={downloadCsvTemplate}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-slate-500" />
            Template CSV
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Upload className="h-3.5 w-3.5 text-indigo-600" />
            Import CSV
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleCsvUpload}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => exportOperationalToCsv(filteredRecords)}
            disabled={filteredRecords.length === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-3.5 w-3.5 text-emerald-600" />
            Export CSV
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Tambah Data
          </button>
        </div>
      </div>

      {/* Import Notice */}
      {importNotice && (
        <div
          className={`mt-4 flex items-center justify-between rounded-xl border px-4 py-2.5 text-xs font-medium ${
            importNotice.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          <span>{importNotice.message}</span>
          <button
            type="button"
            onClick={() => setImportNotice(null)}
            aria-label="Tutup notifikasi"
            className="ml-3 rounded-md p-0.5 hover:bg-black/5"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Search & Filters */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari item, divisi, atau catatan..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter Divisi Tabel"
            value={divisionFilter}
            onChange={(e) => setDivisionFilter(e.target.value)}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 outline-none transition focus:border-indigo-500 focus:bg-white"
          >
            <option value="ALL">Semua Divisi</option>
            {divisions.map((div) => (
              <option key={div} value={div}>
                {div}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter Status Tabel"
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "ALL" | OperationalStatus)
            }
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 outline-none transition focus:border-indigo-500 focus:bg-white"
          >
            <option value="ALL">Semua Status</option>
            <option value="Tercapai">Tercapai</option>
            <option value="Mendekati Target">Mendekati Target</option>
            <option value="Perlu Evaluasi">Perlu Evaluasi</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200/80">
        <table className="w-full min-w-[780px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/90 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
              <th className="px-4 py-3">Tanggal</th>
              <th className="px-4 py-3">Divisi / Cabang</th>
              <th className="px-4 py-3">Item / Program</th>
              <th className="px-4 py-3 text-right">Target</th>
              <th className="px-4 py-3 text-right">Realisasi</th>
              <th className="px-4 py-3 text-right">Capaian</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {filteredRecords.length === 0 ? (
              <tr>
                <td
                  colSpan={8}
                  className="px-4 py-10 text-center text-sm text-slate-400"
                >
                  Belum ada data yang sesuai dengan pencarian atau filter Anda.
                </td>
              </tr>
            ) : (
              filteredRecords.map((rec) => {
                const pct = computeAchievementPercent(
                  rec.target,
                  rec.realisasi
                );
                return (
                  <tr
                    key={rec.id}
                    className="transition-colors hover:bg-slate-50/70"
                  >
                    <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-600">
                      {formatDateId(rec.tanggal)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 font-semibold text-slate-800">
                      {rec.divisi}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-slate-900">
                        {rec.itemProgram}
                      </p>
                      {rec.catatan && (
                        <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-400">
                          {rec.catatan}
                        </p>
                      )}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-medium text-slate-700">
                      {formatNumber(rec.target)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-slate-900">
                      {formatNumber(rec.realisasi)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-bold">
                      <span
                        className={
                          pct >= 100
                            ? "text-emerald-600"
                            : pct >= 80
                              ? "text-amber-600"
                              : "text-rose-600"
                        }
                      >
                        {formatPercent(pct)}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE_MAP[rec.status]}`}
                      >
                        {rec.status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => openEditModal(rec)}
                          title="Edit data"
                          aria-label={`Edit ${rec.itemProgram}`}
                          className="rounded-lg p-1.5 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(rec.id)}
                          title="Hapus data"
                          aria-label={`Hapus ${rec.itemProgram}`}
                          className="rounded-lg p-1.5 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <p className="mt-3 text-[11px] text-slate-400">
        Menampilkan {filteredRecords.length} dari {records.length} total baris
        laporan.
      </p>

      {/* Modal Form Tambah/Edit */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="op-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3
                id="op-modal-title"
                className="text-base font-bold text-slate-900"
              >
                {editingId ? "Edit Data Laporan" : "Tambah Data Laporan Baru"}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Tutup modal"
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              {formError && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Tanggal
                  </label>
                  <input
                    type="date"
                    required
                    value={form.tanggal}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, tanggal: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Divisi / Cabang
                  </label>
                  <input
                    type="text"
                    required
                    list="divisi-suggestions"
                    value={form.divisi}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, divisi: e.target.value }))
                    }
                    placeholder="Contoh: Marketing Support"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500"
                  />
                  <datalist id="divisi-suggestions">
                    {Array.from(new Set([...DIVISI_OPTIONS, ...divisions])).map(
                      (div) => (
                        <option key={div} value={div} />
                      )
                    )}
                  </datalist>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Item / Program
                </label>
                <input
                  type="text"
                  required
                  value={form.itemProgram}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, itemProgram: e.target.value }))
                  }
                  placeholder="Contoh: Akuisisi Leads B2B"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Target
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    required
                    value={form.target}
                    onChange={(e) =>
                      handleNumericChange("target", e.target.value)
                    }
                    placeholder="0"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Realisasi
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    required
                    value={form.realisasi}
                    onChange={(e) =>
                      handleNumericChange("realisasi", e.target.value)
                    }
                    placeholder="0"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700">
                    Status
                  </label>
                  <label className="flex items-center gap-1.5 text-[11px] text-slate-500">
                    <input
                      type="checkbox"
                      checked={autoStatus}
                      onChange={(e) => setAutoStatus(e.target.checked)}
                      className="rounded border-slate-300 text-indigo-600"
                    />
                    Otomatis dari capaian
                  </label>
                </div>
                <select
                  value={form.status}
                  onChange={(e) => {
                    setAutoStatus(false);
                    setForm((p) => ({
                      ...p,
                      status: e.target.value as OperationalStatus,
                    }));
                  }}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500"
                >
                  <option value="Tercapai">Tercapai (&ge; 100%)</option>
                  <option value="Mendekati Target">
                    Mendekati Target (80% - 99%)
                  </option>
                  <option value="Perlu Evaluasi">
                    Perlu Evaluasi (&lt; 80%)
                  </option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Catatan (Opsional)
                </label>
                <textarea
                  rows={2}
                  value={form.catatan}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, catatan: e.target.value }))
                  }
                  placeholder="Ringkasan kendala atau konteks pencapaian..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700"
                >
                  {editingId ? "Simpan Perubahan" : "Simpan Data"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
