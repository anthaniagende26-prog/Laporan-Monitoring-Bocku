"use client";

import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  User,
  Calendar,
  Building2,
} from "lucide-react";
import { PdcaRecord, PdcaStatus } from "@/types/monitoring";
import { DIVISI_OPTIONS } from "@/data/dummyData";
import { formatDateId } from "@/utils/format";

interface PdcaModuleProps {
  records: PdcaRecord[];
  onAdd: (record: Omit<PdcaRecord, "id">) => void;
  onUpdate: (record: PdcaRecord) => void;
  onDelete: (id: string) => void;
  divisions: string[];
}

interface PdcaFormState {
  tanggal: string;
  divisi: string;
  judulKendala: string;
  pic: string;
  plan: string;
  doStep: string;
  check: string;
  act: string;
  status: PdcaStatus;
}

const PDCA_STATUS_STYLES: Record<PdcaStatus, string> = {
  Open: "bg-rose-50 text-rose-700 border-rose-200",
  "In Progress": "bg-amber-50 text-amber-700 border-amber-200",
  Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

function createEmptyPdcaForm(): PdcaFormState {
  return {
    tanggal: new Date().toISOString().slice(0, 10),
    divisi: DIVISI_OPTIONS[0],
    judulKendala: "",
    pic: "",
    plan: "",
    doStep: "",
    check: "",
    act: "",
    status: "Open",
  };
}

export default function PdcaModule({
  records,
  onAdd,
  onUpdate,
  onDelete,
  divisions,
}: PdcaModuleProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | PdcaStatus>("ALL");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<PdcaFormState>(createEmptyPdcaForm);
  const [formError, setFormError] = useState("");

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return records
      .filter((rec) => {
        if (statusFilter !== "ALL" && rec.status !== statusFilter) {
          return false;
        }
        if (q) {
          const text =
            `${rec.judulKendala} ${rec.divisi} ${rec.pic} ${rec.plan} ${rec.doStep} ${rec.check} ${rec.act}`.toLowerCase();
          if (!text.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => b.tanggal.localeCompare(a.tanggal));
  }, [records, searchQuery, statusFilter]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(createEmptyPdcaForm());
    setFormError("");
    setIsModalOpen(true);
  };

  const openEditModal = (rec: PdcaRecord) => {
    setEditingId(rec.id);
    setForm({
      tanggal: rec.tanggal,
      divisi: rec.divisi,
      judulKendala: rec.judulKendala,
      pic: rec.pic,
      plan: rec.plan,
      doStep: rec.doStep,
      check: rec.check,
      act: rec.act,
      status: rec.status,
    });
    setFormError("");
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !form.judulKendala.trim() ||
      !form.divisi.trim() ||
      !form.pic.trim() ||
      !form.plan.trim()
    ) {
      setFormError(
        "Judul Kendala, Divisi, PIC, dan bagian Plan wajib diisi."
      );
      return;
    }

    const payload = {
      tanggal: form.tanggal,
      divisi: form.divisi.trim(),
      judulKendala: form.judulKendala.trim(),
      pic: form.pic.trim(),
      plan: form.plan.trim(),
      doStep: form.doStep.trim() || "-",
      check: form.check.trim() || "-",
      act: form.act.trim() || "-",
      status: form.status,
    };

    if (editingId) {
      onUpdate({ id: editingId, ...payload });
    } else {
      onAdd(payload);
    }
    setIsModalOpen(false);
  };

  const handleQuickStatusChange = (rec: PdcaRecord, newStatus: PdcaStatus) => {
    onUpdate({ ...rec, status: newStatus });
  };

  return (
    <section className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs sm:p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900 sm:text-lg">
            Modul Siklus PDCA (Plan - Do - Check - Act)
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            Dokumentasi kendala operasional, langkah perbaikan, evaluasi akar
            masalah, dan standarisasi
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" />
          Tambah Catatan PDCA
        </button>
      </div>

      {/* Search & Status Filter */}
      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari kendala, PIC, atau divisi..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-xs text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(["ALL", "Open", "In Progress", "Completed"] as const).map(
            (st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  statusFilter === st
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
              >
                {st === "ALL" ? "Semua Status" : st}
              </button>
            )
          )}
        </div>
      </div>

      {/* PDCA Cards */}
      <div className="mt-5 space-y-4">
        {filteredRecords.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/50 py-12 text-center">
            <p className="text-sm font-medium text-slate-500">
              Tidak ada catatan PDCA yang ditemukan.
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Klik &ldquo;Tambah Catatan PDCA&rdquo; untuk mendokumentasikan
              rencana perbaikan baru.
            </p>
          </div>
        ) : (
          filteredRecords.map((rec) => (
            <article
              key={rec.id}
              className="rounded-2xl border border-slate-200/90 bg-slate-50/40 p-4 transition hover:border-slate-300 sm:p-5"
            >
              <div className="flex flex-col gap-3 border-b border-slate-200/70 pb-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900 sm:text-base">
                      {rec.judulKendala}
                    </h3>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${PDCA_STATUS_STYLES[rec.status]}`}
                    >
                      {rec.status}
                    </span>
                  </div>

                  <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Building2 className="h-3.5 w-3.5 text-slate-400" />
                      {rec.divisi}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <User className="h-3.5 w-3.5 text-slate-400" />
                      PIC: <strong className="text-slate-700">{rec.pic}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-slate-400" />
                      {formatDateId(rec.tanggal)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-start">
                  <select
                    aria-label={`Ubah status ${rec.judulKendala}`}
                    value={rec.status}
                    onChange={(e) =>
                      handleQuickStatusChange(rec, e.target.value as PdcaStatus)
                    }
                    className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 outline-none focus:border-indigo-500"
                  >
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Completed">Completed</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => openEditModal(rec)}
                    title="Edit PDCA"
                    aria-label={`Edit ${rec.judulKendala}`}
                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(rec.id)}
                    title="Hapus PDCA"
                    aria-label={`Hapus ${rec.judulKendala}`}
                    className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* 4 Kuadran PDCA */}
              <div className="mt-3.5 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-xl border border-indigo-100 bg-white p-3">
                  <span className="inline-block rounded-md bg-indigo-50 px-2 py-0.5 text-[10px] font-bold tracking-wider text-indigo-700 uppercase">
                    Plan (Rencana)
                  </span>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700">
                    {rec.plan}
                  </p>
                </div>

                <div className="rounded-xl border border-sky-100 bg-white p-3">
                  <span className="inline-block rounded-md bg-sky-50 px-2 py-0.5 text-[10px] font-bold tracking-wider text-sky-700 uppercase">
                    Do (Eksekusi)
                  </span>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700">
                    {rec.doStep}
                  </p>
                </div>

                <div className="rounded-xl border border-amber-100 bg-white p-3">
                  <span className="inline-block rounded-md bg-amber-50 px-2 py-0.5 text-[10px] font-bold tracking-wider text-amber-700 uppercase">
                    Check (Evaluasi)
                  </span>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700">
                    {rec.check}
                  </p>
                </div>

                <div className="rounded-xl border border-emerald-100 bg-white p-3">
                  <span className="inline-block rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-bold tracking-wider text-emerald-700 uppercase">
                    Act (Tindak Lanjut)
                  </span>
                  <p className="mt-2 text-xs leading-relaxed text-slate-700">
                    {rec.act}
                  </p>
                </div>
              </div>
            </article>
          ))
        )}
      </div>

      {/* Modal Tambah/Edit PDCA */}
      {isModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pdca-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3
                id="pdca-modal-title"
                className="text-base font-bold text-slate-900"
              >
                {editingId ? "Edit Catatan PDCA" : "Tambah Catatan PDCA Baru"}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Tutup modal PDCA"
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

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Judul Kendala / Temuan
                </label>
                <input
                  type="text"
                  required
                  value={form.judulKendala}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, judulKendala: e.target.value }))
                  }
                  placeholder="Contoh: Keterlambatan Pengiriman Rute Selatan"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    Divisi / Cabang
                  </label>
                  <input
                    type="text"
                    required
                    list="pdca-divisi-list"
                    value={form.divisi}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, divisi: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500"
                  />
                  <datalist id="pdca-divisi-list">
                    {Array.from(new Set([...DIVISI_OPTIONS, ...divisions])).map(
                      (div) => (
                        <option key={div} value={div} />
                      )
                    )}
                  </datalist>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    PIC
                  </label>
                  <input
                    type="text"
                    required
                    value={form.pic}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, pic: e.target.value }))
                    }
                    placeholder="Nama PIC"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500"
                  />
                </div>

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
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-indigo-700">
                    1. Plan (Rencana Target / Perbaikan)
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={form.plan}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, plan: e.target.value }))
                    }
                    placeholder="Apa target perbaikan yang ingin dicapai?"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-sky-700">
                    2. Do (Langkah Eksekusi)
                  </label>
                  <textarea
                    rows={3}
                    value={form.doStep}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, doStep: e.target.value }))
                    }
                    placeholder="Tindakan konkret yang dilakukan di lapangan..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-amber-700">
                    3. Check (Hasil Evaluasi / Penyebab Kendala)
                  </label>
                  <textarea
                    rows={3}
                    value={form.check}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, check: e.target.value }))
                    }
                    placeholder="Hasil pemantauan dan akar masalah yang ditemukan..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-emerald-700">
                    4. Act (Tindak Lanjut / Standarisasi)
                  </label>
                  <textarea
                    rows={3}
                    value={form.act}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, act: e.target.value }))
                    }
                    placeholder="Standarisasi SOP atau langkah lanjutan..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  Status Siklus PDCA
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      status: e.target.value as PdcaStatus,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-800 outline-none focus:border-indigo-500 sm:w-56"
                >
                  <option value="Open">Open</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Completed">Completed</option>
                </select>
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
                  {editingId ? "Simpan Perubahan" : "Simpan Catatan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
