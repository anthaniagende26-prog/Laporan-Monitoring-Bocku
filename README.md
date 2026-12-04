# Laporan Monitoring Bocku — PDCA & Operational Monitoring Dashboard

Aplikasi web dashboard profesional untuk tim **Marketing Support** dan **Operasional** dalam memantau pencapaian target vs realisasi, mengelola laporan harian/mingguan/bulanan, serta mendokumentasikan siklus **PDCA (Plan - Do - Check - Act)** secara terstruktur.

Dibangun menggunakan **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, dan **Recharts**, siap di-push ke GitHub dan di-deploy ke **Vercel**.

---

## Fitur Utama

1. **Ringkasan KPI (Top Cards)**
   - **Target Periode**: Akumulasi target berdasarkan filter divisi/periode.
   - **Realisasi Aktual**: Akumulasi capaian aktual beserta selisih terhadap target.
   - **Persentase Pencapaian**: Terhitung otomatis lengkap dengan indikator status (*Tercapai*, *Mendekati*, *Perlu Evaluasi*) dan progress bar.
   - **Action Plan PDCA Aktif**: Jumlah catatan PDCA yang berstatus *Open* atau *In Progress*.

2. **Grafik Interaktif Target vs Realisasi**
   - Mendukung tampilan **Grafik Batang (Bar)** dan **Grafik Garis (Line)**.
   - Dapat diubah granularitasnya per **Bulan** maupun per **Minggu**.
   - Dilengkapi filter **Divisi/Cabang** dan **Periode Bulan** serta tooltip interaktif.

3. **Tabel Data Operasional & Penjualan (CRUD + CSV)**
   - **Tambah, Edit, Hapus** data laporan (Tanggal, Divisi/Cabang, Item/Program, Target, Realisasi, Status, Catatan).
   - **Pencarian & Filter** berdasarkan kata kunci, divisi, dan status pencapaian.
   - **Import & Export CSV**: Unduh template CSV, impor data dari file CSV (mendukung pemisah koma `,` maupun titik koma `;` dari Excel Indonesia), dan ekspor laporan ke CSV UTF-8.
   - **Persistensi `localStorage`** dengan tombol **"Reset ke Data Contoh (Dummy)"** agar siapa pun dapat langsung mencoba aplikasi tanpa setup database.

4. **Modul Siklus PDCA (Plan - Do - Check - Act)**
   - Form & daftar kartu evaluasi untuk setiap kendala/temuan operasional:
     - **Plan**: Rencana target / perbaikan.
     - **Do**: Langkah eksekusi di lapangan.
     - **Check**: Hasil evaluasi & penyebab kendala.
     - **Act**: Tindak lanjut / standarisasi SOP.
   - Lengkap dengan PIC, Divisi, Tanggal, dan status (*Open*, *In Progress*, *Completed*).

---

## Cara Menjalankan Secara Lokal

Pastikan Anda sudah menginstal **Node.js** (disarankan v18+ atau v20+).

```bash
# 1. Masuk ke direktori proyek
cd "Laporan Monitoring Bocku"

# 2. Instal dependensi
npm install

# 3. Jalankan server development
npm run dev
```

Buka browser dan akses [http://localhost:3000](http://localhost:3000).

### Verifikasi Build Produksi

```bash
npm run lint
npm run build
npm run start
```

---

## Format Import CSV

Anda dapat menekan tombol **Template CSV** di dalam aplikasi untuk mengunduh contoh file, atau menyiapkan file `.csv` dengan urutan kolom berikut:

```csv
Tanggal,Divisi/Cabang,Item/Program,Target,Realisasi,Status,Catatan
2026-12-01,Marketing Support,Kampanye Media Sosial Q4,500,520,Tercapai,Contoh catatan
```

- Format tanggal mendukung `YYYY-MM-DD` maupun `DD/MM/YYYY`.
- Kolom `Status` bersifat opsional (jika dikosongkan akan dihitung otomatis dari rasio Realisasi / Target).

---

## Catatan Deployment ke Vercel

1. Push seluruh kode proyek ini ke repository **GitHub**.
2. Buka [Vercel](https://vercel.com/) dan klik **Add New Project**.
3. Pilih repository GitHub Anda. Vercel akan otomatis mendeteksi **Next.js**.
4. Gunakan pengaturan default (`npm run build`) lalu klik **Deploy**.
5. Tidak diperlukan environment variable tambahan karena persistensi demo menggunakan `localStorage` di sisi browser.
