import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Laporan Monitoring Bocku | PDCA & Operational Monitoring Dashboard",
  description:
    "Dashboard profesional untuk memantau target vs realisasi operasional, mengelola laporan penjualan/marketing support, dan mendokumentasikan siklus PDCA.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        {children}
      </body>
    </html>
  );
}
