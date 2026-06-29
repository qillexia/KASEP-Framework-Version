import { useState, useEffect, useRef } from "react";
import Sidebar from "../components/Sidebar";
import { apiGetLaporan } from "../services/api";
import type { LaporanStats } from "../types";
import { useAlert } from "../contexts/useAlert";

export default function LaporanPosyandu() {
  const [activeMenu, setActiveMenu] = useState("Laporan Posyandu");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [stats, setStats] = useState<LaporanStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [bulan, setBulan] = useState(new Date().toISOString().slice(5, 7));
  const [tahun, setTahun] = useState(new Date().toISOString().slice(0, 4));
  const [lingkungan, setLingkungan] = useState("all");
  const reportRef = useRef<HTMLDivElement>(null);
  const { showAlert } = useAlert();

  const handleMenuChange = (name: string, hash: string) => {
    setActiveMenu(name);
    window.location.hash = hash;
    setMobileSidebarOpen(false);
  };

  const fetchData = () => {
    setLoading(true);
    apiGetLaporan({ bulan, tahun, lingkungan })
      .then((data) => setStats(data))
      .catch((err) => {
        void showAlert("Gagal", "Gagal memuat laporan: " + (err instanceof Error ? err.message : "Koneksi error"));
      })
      .finally(() => setLoading(false));
  };

  const fetched = useRef(false);
  useEffect(() => {
    if (!fetched.current) {
      fetched.current = true;
      fetchData();
    }
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const bulanNama = (m: string) => {
    const d = new Date(Number(tahun), Number(m) - 1);
    return d.toLocaleDateString("id-ID", { month: "long" });
  };

  const trend = stats?.trend ?? [];
  const trendMax = trend.length > 0 ? Math.max(...trend.map((t) => t.value), 1) : 1;

  const tableData = (stats?.table_data ?? []) as Record<string, unknown>[];

  const lingkunganLabel = lingkungan === "all" ? "Semua Wilayah" : lingkungan;

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800">
      <style>{`
        @page { size: A4 portrait; margin: 1.5cm; }
        @media print {
          body { 
            background: white !important; 
            color: black !important;
            font-family: 'Times New Roman', Times, serif !important;
          }
          .sidebar, header, #laporan-controls, #stat-cards, .print-hide-full, .no-print { display: none !important; }
          main { padding: 0 !important; margin: 0 !important; width: 100% !important; background: white !important; }
          .flex.min-h-screen { display: block !important; }
          #laporan-print { padding: 0 !important; margin: 0 !important; }
          #laporan-print > .space-y-5 > * { margin-bottom: 0 !important; }
          .print-only { display: block !important; }
          
          /* Kop Surat */
          .print-kop-surat { display: flex; align-items: center; justify-content: center; text-align: center; margin-bottom: 5px; }
          .kop-text h2 { font-size: 14pt; margin: 0; font-weight: bold; letter-spacing: 1px; }
          .kop-text h1 { font-size: 16pt; margin: 0; font-weight: bold; text-transform: uppercase; letter-spacing: 1.5px; }
          .kop-text p { font-size: 10pt; margin: 4px 0 0 0; }
          .print-divider { border-bottom: 3px solid black; border-top: 1px solid black; height: 2px; margin-bottom: 20px; }
          
          /* Title */
          .print-title { text-align: center; margin-bottom: 20px; }
          .print-title h3 { font-size: 12pt; font-weight: bold; margin: 0; text-decoration: underline; text-transform: uppercase; }
          .print-title p { font-size: 11pt; margin: 5px 0 0 0; }

          /* Info Table */
          .print-info-table { font-size: 11pt; margin-bottom: 20px; width: 100%; max-width: 400px; }
          .print-info-table td { padding: 2px 5px 2px 0; vertical-align: top; }

          /* Data Table */
          .glass-table { width: 100% !important; border-collapse: collapse !important; border: 1px solid #000 !important; margin-bottom: 30px; font-size: 10pt !important; }
          .glass-table th, .glass-table td { border: 1px solid #000 !important; color: #000 !important; padding: 6px 8px !important; text-align: left; vertical-align: middle; }
          .glass-table th { background: #e5e7eb !important; -webkit-print-color-adjust: exact; font-weight: bold; text-align: center; text-transform: uppercase; font-size: 9pt !important; }
          .glass-table td.text-center { text-align: center; }
          
          /* Signatures */
          .print-signatures { display: flex; justify-content: space-between; margin-top: 30px; font-size: 11pt; page-break-inside: avoid; }
          .signature-box { text-align: center; width: 250px; }
          .signature-date { margin-bottom: 5px; }
          .signature-title { margin-bottom: 60px; }
          .signature-name { font-weight: bold; text-decoration: underline; }
          .signature-nip { margin-top: 2px; }
        }
        .print-only { display: none; }
      `}</style>
      <Sidebar activeMenu={activeMenu} onMenuChange={handleMenuChange} isMobileOpen={mobileSidebarOpen} onMobileClose={() => setMobileSidebarOpen(false)} />

      <main className="flex-1 lg:pl-64">
        <header className="flex flex-wrap items-center gap-3 border-b border-slate-200/60 bg-white/50 px-4 py-4 sm:px-8 sm:py-5 no-print">
          <button onClick={() => setMobileSidebarOpen(true)} className="flex items-center justify-center rounded-lg border border-slate-200/60 bg-white p-2 text-slate-600 lg:hidden">
            <span className="material-symbols-outlined text-xl">menu</span>
          </button>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">Laporan Posyandu</h2>
            <p className="text-sm text-slate-500 mt-0.5">Rekap data dan statistik Posyandu Windusengkahan</p>
          </div>
        </header>

        <div className="p-8 space-y-5 no-print" id="laporan-controls" data-aos="fade-up">
          <div className="flex flex-wrap items-end gap-4">
            <div className="w-full sm:w-auto">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Bulan</label>
              <select value={bulan} onChange={(e) => setBulan(e.target.value)} className="w-full sm:w-auto rounded-lg border border-slate-200/60 bg-white/80 px-3 py-2.5 text-sm outline-none focus:border-emerald-400">
                {Array.from({ length: 12 }, (_, i) => {
                  const m = String(i + 1).padStart(2, "0");
                  return <option key={m} value={m}>{bulanNama(m)}</option>;
                })}
              </select>
            </div>
            <div className="w-full sm:w-auto">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Tahun</label>
              <select value={tahun} onChange={(e) => setTahun(e.target.value)} className="w-full sm:w-auto rounded-lg border border-slate-200/60 bg-white/80 px-3 py-2.5 text-sm outline-none focus:border-emerald-400">
                {Array.from({ length: 5 }, (_, i) => {
                  const y = String(new Date().getFullYear() - 2 + i);
                  return <option key={y} value={y}>{y}</option>;
                })}
              </select>
            </div>
            <div className="w-full sm:w-auto">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1">Lingkungan</label>
              <select value={lingkungan} onChange={(e) => setLingkungan(e.target.value)} className="w-full sm:w-auto rounded-lg border border-slate-200/60 bg-white/80 px-3 py-2.5 text-sm outline-none focus:border-emerald-400">
                <option value="all">Semua Wilayah</option>
                <option value="Lingkungan Subur">Lingkungan Subur</option>
                <option value="Lingkungan Mukti">Lingkungan Mukti</option>
              </select>
            </div>
            <button onClick={fetchData} className="rounded-lg bg-emerald-500 px-4 py-2.5 text-sm font-bold text-white transition-all hover:bg-emerald-600">
              Terapkan Filter
            </button>
            <button onClick={handlePrint}
              className="rounded-lg bg-rose-500 px-4 py-2.5 text-sm font-bold text-white transition-all hover:bg-rose-600 active:scale-[0.98] flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/><polyline points="10 9 9 9 8 9"/></svg>
              Export PDF
            </button>
          </div>
        </div>

        <div className="p-8 pt-0 space-y-5" ref={reportRef} id="laporan-print">
          {/* PRINT ONLY - Formal Document Header */}
          <div className="print-only">
            <div className="print-kop-surat">
              <div className="kop-text">
                <h2>PEMERINTAH KABUPATEN KUNINGAN</h2>
                <h2>KECAMATAN WINDUSENGKAHAN</h2>
                <h1>KANTOR KEPALA DESA WINDUSENGKAHAN</h1>
                <p>Jalan Raya Windusengkahan No. 1, Kode Pos 45552</p>
              </div>
            </div>
            <div className="print-divider"></div>

            <div className="print-title">
              <h3>LAPORAN BULANAN KEGIATAN POSYANDU</h3>
              <p>Periode: {bulanNama(bulan)} {tahun}</p>
            </div>
            
            <table className="print-info-table">
              <tbody>
                <tr>
                  <td width="150">Wilayah</td>
                  <td width="10">:</td>
                  <td>{lingkunganLabel}</td>
                </tr>
                <tr>
                  <td>Total Balita Terdaftar</td>
                  <td>:</td>
                  <td>{stats?.total_balita ?? 0} Anak</td>
                </tr>
                <tr>
                  <td>Balita Ditimbang</td>
                  <td>:</td>
                  <td>{stats?.count_ditimbang ?? 0} Anak</td>
                </tr>
                <tr>
                  <td>Status Waspada Gizi</td>
                  <td>:</td>
                  <td>{stats?.count_bermasalah ?? 0} Anak</td>
                </tr>
              </tbody>
            </table>
          </div>



          {/* Kartu Statistik */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" id="stat-cards" data-aos="fade-up" data-aos-delay="50">
            <div className="rounded-xl border border-slate-200/60 bg-white p-5 shadow-sm card-print">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-500 no-print">
                <span className="material-symbols-outlined text-2xl">groups</span>
              </div>
              <p className="mt-4 text-2xl font-bold text-slate-800">{loading ? "-" : String(stats?.total_balita ?? 0)}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-400">Total Balita Terdaftar</p>
            </div>
            <div className="rounded-xl border border-slate-200/60 bg-white p-5 shadow-sm card-print">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-500 no-print">
                <span className="material-symbols-outlined text-2xl">personal_injury</span>
              </div>
              <p className="mt-4 text-2xl font-bold text-slate-800">{loading ? "-" : String(stats?.count_ditimbang ?? 0)}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-400">Balita Datang Bulan Ini</p>
            </div>
            <div className="rounded-xl border border-slate-200/60 bg-white p-5 shadow-sm card-print">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-500 no-print">
                <span className="material-symbols-outlined text-2xl">trending_up</span>
              </div>
              <p className="mt-4 text-2xl font-bold text-slate-800">{loading ? "-" : `${stats?.cakupan_layanan ?? 0}%`}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-400">Cakupan Layanan</p>
            </div>
            <div className="rounded-xl border border-slate-200/60 bg-white p-5 shadow-sm card-print">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-500 no-print">
                <span className="material-symbols-outlined text-2xl">warning</span>
              </div>
              <p className="mt-4 text-2xl font-bold text-slate-800">{loading ? "-" : String(stats?.count_bermasalah ?? 0)}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-wider text-slate-400">Balita Waspada Gizi</p>
            </div>
          </div>

          {/* Grafik + Status Gizi */}
          <div className="grid gap-5 lg:grid-cols-2 print-hide-full">
            <div className="rounded-xl border border-slate-200/60 bg-white/70 p-5 shadow-sm card-print">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-4">
                <span className="h-3.5 w-1 rounded-full bg-emerald-500 no-print" />
                Kunjungan Balita per Bulan — {tahun}
              </h3>
              <div className="min-h-[220px]">
                {trend.length > 0 ? (
                  <div className="w-full space-y-2.5">
                    {trend.map((t) => (
                      <div key={t.label} className="flex items-center gap-3 text-sm">
                        <span className="w-10 font-bold text-slate-600 text-center">{t.label}</span>
                        <div className="flex-1 h-6 bg-slate-100 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${(t.value / trendMax) * 100}%` }} />
                        </div>
                        <span className="w-10 text-right font-semibold text-slate-600">{t.value}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <span className="material-symbols-outlined text-5xl text-slate-300 no-print">bar_chart</span>
                    <p className="mt-2 text-sm text-slate-400">Tidak ada data kunjungan untuk tahun {tahun}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200/60 bg-white/70 p-5 shadow-sm card-print">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-4">
                <span className="h-3.5 w-1 rounded-full bg-emerald-500 no-print" />
                Status Gizi Balita
              </h3>
              <div className="min-h-[220px]">
                {stats?.status_dist ? (() => {
                  const dist = stats.status_dist;
                  const total = dist.Normal + dist.Kurang + dist.Buruk;
                  const colors: Record<string, string> = { Normal: "bg-emerald-500", Kurang: "bg-amber-500", Buruk: "bg-rose-500" };
                  return (
                    <div className="w-full space-y-3">
                      {Object.entries(dist).map(([key, val]) => (
                        <div key={key} className="flex items-center gap-3 text-sm">
                          <span className={`w-16 font-bold ${key === "Normal" ? "text-emerald-600" : key === "Kurang" ? "text-amber-500" : "text-rose-500"}`}>{key}</span>
                          <div className="flex-1 h-5 bg-slate-100 rounded-full overflow-hidden">
                            <div className={`h-full rounded-full ${colors[key]}`} style={{ width: `${total > 0 ? (val / total) * 100 : 0}%` }} />
                          </div>
                          <span className="w-8 text-right text-slate-500">{val}</span>
                        </div>
                      ))}
                      {total === 0 && (
                        <div className="flex flex-col items-center justify-center py-8 text-center">
                          <span className="material-symbols-outlined text-5xl text-slate-300 no-print">pie_chart</span>
                          <p className="mt-2 text-sm text-slate-400">Tidak ada data status gizi</p>
                        </div>
                      )}
                    </div>
                  );
                })() : (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <span className="material-symbols-outlined text-5xl text-slate-300 no-print">pie_chart</span>
                    <p className="mt-2 text-sm text-slate-400">Tidak ada data status gizi</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Tabel Detail (screen) */}
          {tableData.length > 0 && (
            <div className="rounded-xl border border-slate-200/60 bg-white/70 p-5 shadow-sm overflow-x-auto card-print no-print">
              <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2 mb-4">
                <span className="h-3.5 w-1 rounded-full bg-emerald-500 no-print" />
                Detail Pemeriksaan — {bulanNama(bulan)} {tahun}
              </h3>
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-200/60 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                    <th className="pb-3 pr-3 w-10 whitespace-nowrap">No</th>
                    <th className="pb-3 pr-4 whitespace-nowrap">Nama Balita</th>
                    <th className="pb-3 pr-4 whitespace-nowrap">Orang Tua</th>
                    <th className="pb-3 pr-4 whitespace-nowrap">Alamat</th>
                    <th className="pb-3 pr-4 whitespace-nowrap">Status Gizi</th>
                    <th className="pb-3 pr-4 whitespace-nowrap">BB</th>
                    <th className="pb-3 pr-4 whitespace-nowrap">TB</th>
                    <th className="pb-3 whitespace-nowrap">Stunting</th>
                  </tr>
                </thead>
                <tbody>
                  {tableData.map((row, i) => (
                    <tr key={i} className="border-b border-slate-100/80 hover:bg-emerald-50/30">
                      <td className="py-3 pr-3 text-slate-500 whitespace-nowrap text-center">{i + 1}</td>
                      <td className="py-3 pr-4 font-bold text-slate-800 whitespace-nowrap">{String(row.nama_balita ?? "")}</td>
                      <td className="py-3 pr-4 text-slate-600 whitespace-nowrap">{String(row.nama_ortu ?? "")}</td>
                      <td className="py-3 pr-4 text-slate-500 whitespace-nowrap">{String(row.alamat ?? "")}</td>
                      <td className="py-3 pr-4 whitespace-nowrap">
                        <span className={`inline-block rounded-full border px-3 py-1 text-[10px] font-bold uppercase ${String(row.status_gizi ?? "").includes("Normal") ? "border-emerald-200/30 bg-emerald-50 text-emerald-600" : String(row.status_gizi ?? "").includes("Kurang") ? "border-amber-200/30 bg-amber-50 text-amber-500" : "border-rose-200/30 bg-rose-50 text-rose-500"}`}>
                          {String(row.status_gizi ?? "")}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-slate-600 whitespace-nowrap">{String(row.berat_badan ?? "")}</td>
                      <td className="py-3 pr-4 text-slate-600 whitespace-nowrap">{String(row.tinggi_badan ?? "")}</td>
                      <td className="py-3 whitespace-nowrap">
                        <span className={`inline-block rounded-full border px-3 py-1 text-[10px] font-bold uppercase ${String(row.stunting ?? "") === "Ya" ? "border-rose-200/30 bg-rose-50 text-rose-500" : "border-emerald-200/30 bg-emerald-50 text-emerald-600"}`}>
                          {String(row.stunting ?? "Tidak")}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* PRINT TABLE */}
          {tableData.length > 0 && (
            <div className="print-only">
              <table className="glass-table">
                <thead>
                  <tr>
                    <th className="text-center" style={{ width: '5%' }}>No</th>
                    <th style={{ width: '25%' }}>Nama Balita</th>
                    <th className="text-center" style={{ width: '10%' }}>Umur (Bln)</th>
                    <th className="text-center" style={{ width: '10%' }}>BB (kg)</th>
                    <th className="text-center" style={{ width: '10%' }}>TB (cm)</th>
                    <th className="text-center" style={{ width: '20%' }}>Status Gizi</th>
                    <th className="text-center" style={{ width: '20%' }}>Keterangan</th>
                  </tr>
                </thead>
                <tbody>
                  {tableData.map((row, i) => {
                    const isStunting = String(row.stunting ?? "") === "Ya";
                    return (
                      <tr key={i}>
                        <td className="text-center">{i + 1}</td>
                        <td style={{ fontWeight: 700 }}>{String(row.nama_balita ?? "")}</td>
                        <td className="text-center">{String(row.umur_bulan ?? "-")}</td>
                        <td className="text-center">{String(row.berat_badan ?? "-")}</td>
                        <td className="text-center">{String(row.tinggi_badan ?? "-")}</td>
                        <td className="text-center">{String(row.status_gizi ?? "-")}</td>
                        <td className="text-center">{isStunting ? "Perhatian Khusus" : "Sehat"}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Tanda Tangan */}
              <div className="print-signatures">
                <div className="signature-box">
                  <div className="signature-title">Mengetahui,<br/>Kepala Desa Windusengkahan</div>
                  <div className="signature-name">.........................................</div>
                  <div className="signature-nip">NIP. ..............................</div>
                </div>
                <div className="signature-box">
                  <div className="signature-date">Windusengkahan, {new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}</div>
                  <div className="signature-title">Kader Posyandu</div>
                  <div className="signature-name">.........................................</div>
                  <div className="signature-nip">NIP. -</div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
