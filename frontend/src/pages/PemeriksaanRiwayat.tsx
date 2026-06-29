import { useState, useEffect, useRef } from "react";
import Sidebar from "../components/Sidebar";
import { apiGetBalita, apiGetPemeriksaan, apiSaveBalita } from "../services/api";
import type { Balita, Pemeriksaan } from "../types";
import { Chart, registerables } from "chart.js";
import zoomPlugin from "chartjs-plugin-zoom";

Chart.register(...registerables, zoomPlugin);

const umurLabel = (tgl_lahir: string): string => {
  const bulan = Math.floor((Date.now() - new Date(tgl_lahir).getTime()) / (30.44 * 86400000));
  if (bulan < 24) return `${bulan} bulan`;
  return `${Math.floor(bulan / 12)} tahun`;
};

const getAgeMonths = (birth: string, check: string): number => {
  const diff = new Date(check).getTime() - new Date(birth).getTime();
  return Math.max(0, Math.round(diff / (30.44 * 86400000)));
};

const whoBoysBase = {
  sd3neg: [2.1, 2.9, 3.8, 4.4, 4.9, 5.3, 5.7, 5.9, 6.2, 6.4, 6.6, 6.8, 6.9, 7.1, 7.2, 7.4, 7.5, 7.7, 7.8, 8.0, 8.1, 8.2, 8.4, 8.5, 8.6],
  sd2neg: [2.5, 3.4, 4.3, 5.0, 5.6, 6.0, 6.4, 6.7, 6.9, 7.1, 7.4, 7.6, 7.7, 7.9, 8.1, 8.3, 8.4, 8.6, 8.8, 8.9, 9.1, 9.2, 9.4, 9.5, 9.7],
  median: [3.3, 4.5, 5.6, 6.4, 7.0, 7.5, 7.9, 8.3, 8.6, 8.9, 9.2, 9.4, 9.6, 9.9, 10.1, 10.3, 10.5, 10.7, 10.9, 11.1, 11.3, 11.5, 11.8, 12.0, 12.2],
  sd2pos: [4.4, 5.8, 7.1, 8.0, 8.7, 9.3, 9.8, 10.3, 10.7, 11.0, 11.4, 11.7, 12.0, 12.3, 12.6, 12.8, 13.1, 13.4, 13.7, 13.9, 14.2, 14.5, 14.7, 15.0, 15.3],
  sd3pos: [5.0, 6.6, 8.0, 9.0, 9.7, 10.4, 10.9, 11.4, 11.9, 12.3, 12.7, 13.0, 13.3, 13.7, 14.0, 14.3, 14.6, 15.0, 15.3, 15.6, 15.9, 16.2, 16.5, 16.8, 17.1],
};

const whoGirlsBase = {
  sd3neg: [2.0, 2.7, 3.4, 4.0, 4.4, 4.8, 5.1, 5.3, 5.6, 5.8, 5.9, 6.1, 6.3, 6.4, 6.6, 6.7, 6.9, 7.0, 7.2, 7.3, 7.5, 7.6, 7.8, 7.9, 8.1],
  sd2neg: [2.4, 3.2, 3.9, 4.5, 5.0, 5.4, 5.7, 6.0, 6.3, 6.5, 6.7, 6.9, 7.0, 7.2, 7.4, 7.6, 7.7, 7.9, 8.1, 8.2, 8.4, 8.6, 8.7, 8.9, 9.0],
  median: [3.2, 4.2, 5.1, 5.8, 6.4, 6.9, 7.3, 7.6, 7.9, 8.2, 8.5, 8.7, 8.9, 9.2, 9.4, 9.6, 9.8, 10.0, 10.2, 10.4, 10.6, 10.9, 11.1, 11.3, 11.5],
  sd2pos: [4.2, 5.5, 6.6, 7.5, 8.2, 8.8, 9.3, 9.8, 10.2, 10.5, 10.9, 11.2, 11.5, 11.8, 12.1, 12.4, 12.6, 12.9, 13.2, 13.5, 13.7, 14.0, 14.3, 14.6, 14.8],
  sd3pos: [4.8, 6.2, 7.5, 8.5, 9.3, 10.0, 10.5, 11.0, 11.5, 11.9, 12.3, 12.6, 13.0, 13.3, 13.6, 14.0, 14.3, 14.6, 15.0, 15.3, 15.6, 15.9, 16.2, 16.5, 16.8],
};

const extrapolate = (base: Record<string, number[]>) => {
  const result: Record<string, number[]> = {};
  for (const key of Object.keys(base)) {
    const arr = [...base[key]];
    const diff = arr[24] - arr[23];
    for (let i = 25; i <= 60; i++) arr.push(parseFloat((arr[i - 1] + diff).toFixed(1)));
    result[key] = arr;
  }
  return result;
};

const whoBoys = extrapolate(whoBoysBase);
const whoGirls = extrapolate(whoGirlsBase);

export default function PemeriksaanRiwayat() {
  const [activeMenu, setActiveMenu] = useState("Riwayat Pemeriksaan");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [balitaList, setBalitaList] = useState<Balita[]>([]);
  const [search, setSearch] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedBalita, setSelectedBalita] = useState<Balita | null>(null);
  const [riwayat, setRiwayat] = useState<Pemeriksaan[]>([]);
  const chartRef = useRef<HTMLCanvasElement>(null);
  const chartInst = useRef<Chart | null>(null);

  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [regForm, setRegForm] = useState({
    nama_balita: "",
    tgl_lahir: "",
    jenis_kelamin: "",
    lingkungan: "",
  });

  const handleMenuChange = (name: string, hash: string) => {
    setActiveMenu(name);
    window.location.hash = hash;
    setMobileSidebarOpen(false);
  };

  const user = JSON.parse(localStorage.getItem("kasep_user") || "{}");

  useEffect(() => {
    apiGetBalita().then(setBalitaList).catch(() => {});
  }, []);

  const filtered = balitaList.filter((b) => {
    const matchSearch = (b.nama_balita || "").toLowerCase().includes(search.toLowerCase());
    
    // Jika rolenya adalah ortu, maka HANYA tampilkan balita yang nama ortunya sama dengan nama user (case-insensitive)
    if (user.role === "ortu") {
      const matchOrtu = (b.nama_ortu || "").trim().toLowerCase() === (user.nama || "").trim().toLowerCase();
      return matchSearch && matchOrtu;
    }
    
    return matchSearch;
  });

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiSaveBalita({
        ...regForm,
        nama_ortu: user.nama,
        alamat: "", 
      });
      setRegisterModalOpen(false);
      setRegForm({ nama_balita: "", tgl_lahir: "", jenis_kelamin: "", lingkungan: "" });
      const data = await apiGetBalita();
      setBalitaList(data);
    } catch {
      alert("Gagal mendaftarkan balita. Pastikan koneksi server aman.");
    }
  };

  const openModal = async (b: Balita) => {
    setSelectedBalita(b);
    setModalOpen(true);
    try {
      const data = await apiGetPemeriksaan(String(b.id_balita));
      setRiwayat(data);
    } catch {
      setRiwayat([]);
    }
  };

  useEffect(() => {
    if (!modalOpen || !chartRef.current || !selectedBalita || riwayat.length === 0) return;
    if (chartInst.current) chartInst.current.destroy();

    const isLaki = selectedBalita.jenis_kelamin === "Laki-laki";
    const who = isLaki ? whoBoys : whoGirls;
    const patientPoints = riwayat
      .map((p) => ({ x: getAgeMonths(selectedBalita.tgl_lahir, p.tgl_periksa), y: Number(p.berat_badan) }))
      .sort((a, b) => a.x - b.x);

    const maxAge = Math.max(60, ...patientPoints.map((p) => p.x));
    const pointColors = patientPoints.map((pt) => {
      const m = Math.min(Math.max(Math.round(pt.x), 0), 60);
      if (pt.y > who.sd3pos[m]) return "#ef4444";
      if (pt.y > who.sd2pos[m]) return "#eab308";
      if (pt.y >= who.sd2neg[m]) return "#22c55e";
      if (pt.y >= who.sd3neg[m]) return "#eab308";
      return "#ef4444";
    });

    const toXY = (arr: number[]) => arr.map((v, i) => ({ x: i, y: v }));

    const isMobile = window.innerWidth < 640;
    // Mengamankan min-max sumbu Y agar simetris di mobile maupun laptop
    const yMin = isMobile ? 0 : 0; 
    const yMax = isMobile ? 25 : 25;

    chartInst.current = new Chart(chartRef.current, {
      type: "line",
      data: {
        datasets: [
          { label: "Pasien", data: patientPoints, borderColor: "#0f172a", backgroundColor: pointColors, pointBorderColor: "#fff", pointBorderWidth: 2, borderWidth: 3, pointRadius: 6, pointHoverRadius: 8, fill: false, tension: 0.1, spanGaps: true },
          { label: "+3 SD", data: toXY(who.sd3pos), borderColor: "rgba(239,68,68,0.5)", borderWidth: 1, pointRadius: 0, fill: false },
          { label: "+2 SD", data: toXY(who.sd2pos), borderColor: "rgba(234,179,8,0.5)", borderWidth: 1, pointRadius: 0, fill: false },
          { label: "Median", data: toXY(who.median), borderColor: "rgba(34,197,94,0.8)", borderWidth: 2, pointRadius: 0, fill: false },
          { label: "-2 SD", data: toXY(who.sd2neg), borderColor: "rgba(234,179,8,0.5)", borderWidth: 1, pointRadius: 0, fill: false },
          { label: "-3 SD", data: toXY(who.sd3neg), borderColor: "rgba(239,68,68,0.5)", borderWidth: 1, pointRadius: 0, fill: false },
        ],
      },
      options: {
        responsive: true,
        // Diubah ke false agar grafik mau mengikuti tinggi container div kustom kita di layar mobile
        maintainAspectRatio: false, 
        scales: {
          x: { 
            type: "linear", 
            title: { display: true, text: "Umur (Bulan)" }, 
            min: 0, 
            max: maxAge, 
            ticks: { 
              // Mencegah penumpukan angka bulan di HP dengan membatasi jumlah label yang muncul secara otomatis
              maxTicksLimit: isMobile ? 8 : 15,
              stepSize: isMobile ? 6 : 1 
            } 
          },
          y: { title: { display: true, text: "Berat Badan (kg)" }, min: yMin, max: yMax },
        },
        plugins: {
          title: { display: true, text: "Kurva Pertumbuhan KMS (BB/U)" },
          zoom: {
            pan: { enabled: true, mode: "xy" },
            zoom: {
              wheel: { enabled: true },
              pinch: { enabled: true },
              drag: { enabled: true, backgroundColor: "rgba(16,185,129,0.08)", borderColor: "#10b981", borderWidth: 1 },
              mode: "xy",
            },
          },
        },
      },
    });

    return () => { if (chartInst.current) chartInst.current.destroy(); };
  }, [modalOpen, selectedBalita, riwayat]);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800">
      <Sidebar activeMenu={activeMenu} onMenuChange={handleMenuChange} isMobileOpen={mobileSidebarOpen} onMobileClose={() => setMobileSidebarOpen(false)} />

      <main className="flex-1 lg:pl-64">
        <header className="flex flex-wrap items-center gap-3 border-b border-slate-200/60 bg-white/50 px-4 py-4 sm:px-8 sm:py-5">
          <button onClick={() => setMobileSidebarOpen(true)} className="flex items-center justify-center rounded-lg border border-slate-200/60 bg-white p-2 text-slate-600 lg:hidden">
            <span className="material-symbols-outlined text-xl">menu</span>
          </button>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">Riwayat Pemeriksaan</h2>
            <p className="text-sm text-slate-500 mt-0.5">Pantau pertumbuhan balita melalui grafik KMS digital</p>
          </div>
        </header>

        <div className="p-4 sm:p-8 space-y-5" data-aos="fade-up">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative max-w-full sm:max-w-sm flex-1">
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-3 sm:px-4 py-2.5 sm:py-3 pl-9 sm:pl-10 text-sm outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10" placeholder="Cari nama balita..." />
              <span className="material-symbols-outlined absolute left-2.5 sm:left-3 top-1/2 -translate-y-1/2 text-base sm:text-lg text-slate-400">search</span>
            </div>
            {user.role === "ortu" && (
              <button 
                onClick={() => setRegisterModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0fb478] px-5 py-2.5 sm:py-3 text-sm font-bold text-white shadow-md shadow-emerald-600/10 transition-all hover:bg-[#0d9e69] active:scale-95"
              >
                <span className="material-symbols-outlined text-[18px]">add</span>
                Daftarkan Balita
              </button>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" data-aos="fade-up" data-aos-delay="50">
            {filtered.map((b) => {
              const isLaki = b.jenis_kelamin === "Laki-laki";
              return (
                <button key={b.id_balita} onClick={() => openModal(b)}
                  className="rounded-xl border border-slate-200 bg-white/70 p-3 sm:p-4 text-left transition-all hover:border-emerald-400/60 hover:shadow-sm relative">
                  <div className="flex items-center gap-3">
                    <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-bold text-sm ${isLaki ? "bg-sky-100 text-sky-500" : "bg-rose-50 text-rose-500"}`}>
                      {(b.nama_balita || "").charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-slate-800 truncate">{b.nama_balita}</h4>
                      <p className="text-xs text-slate-400">{b.nama_ortu}</p>
                    </div>
                    <span className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold ${isLaki ? "bg-sky-100 text-sky-700" : "bg-rose-100 text-rose-700"}`}>
                      {b.jenis_kelamin}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                    <span>{umurLabel(b.tgl_lahir)}</span>
                    <span className="text-slate-700 font-medium">{b.lingkungan}</span>
                  </div>
                </button>
              );
            })}
          </div>

          {filtered.length === 0 && (
            <div className="rounded-xl border border-slate-200/60 bg-white/70 p-6 shadow-sm text-center">
              <span className="material-symbols-outlined text-4xl text-slate-300">info</span>
              <p className="mt-2 text-sm text-slate-400">Tidak ada balita ditemukan</p>
            </div>
          )}
        </div>
      </main>

      {modalOpen && selectedBalita && (
        <div className="animate-modal-in fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4" onClick={() => { setModalOpen(false); setSelectedBalita(null); }}>
          <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-4 sm:p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between mb-5">
              <div>
                <h3 className="text-base font-black text-slate-900 flex items-center gap-2">
                  <span className="h-4 w-1.5 rounded-full bg-[#0fb478]" />
                  Grafik KMS: {selectedBalita.nama_balita}
                </h3>
                
                {/* Indikator Status Gizi Berdasarkan Pemeriksaan Terakhir */}
                {(() => {
                  if (riwayat.length === 0) return null;
                  const latest = riwayat[riwayat.length - 1];
                  const m = Math.min(Math.max(Math.round(getAgeMonths(selectedBalita.tgl_lahir, latest.tgl_periksa)), 0), 60);
                  const who = selectedBalita.jenis_kelamin === "Laki-laki" ? whoBoys : whoGirls;
                  const y = latest.berat_badan;

                  let badgeStatus = "Normal";
                  let badgeColor = "bg-emerald-50 text-emerald-600 border-emerald-200";
                  let badgeIcon = "check_circle";

                  if (y < who.sd3neg[m] || (latest.status_gizi && (latest.status_gizi.includes("Buruk") || latest.status_gizi.includes("Stunting")))) {
                    badgeStatus = "Gizi Buruk / Stunting";
                    badgeColor = "bg-rose-50 text-rose-600 border-rose-200";
                    badgeIcon = "warning";
                  } else if (y < who.sd2neg[m] || (latest.status_gizi && latest.status_gizi.includes("Kurang"))) {
                    badgeStatus = "Gizi Kurang (Warning)";
                    badgeColor = "bg-amber-50 text-amber-600 border-amber-200";
                    badgeIcon = "error";
                  } else if (y > who.sd3pos[m]) {
                    badgeStatus = "Obesitas";
                    badgeColor = "bg-rose-50 text-rose-600 border-rose-200";
                    badgeIcon = "warning";
                  } else if (y > who.sd2pos[m]) {
                    badgeStatus = "Risiko Lebih (Warning)";
                    badgeColor = "bg-amber-50 text-amber-600 border-amber-200";
                    badgeIcon = "error";
                  }

                  return (
                    <div className={`mt-2 flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold ${badgeColor}`}>
                      <span className="material-symbols-outlined text-[16px]">{badgeIcon}</span>
                      Status Terakhir: {badgeStatus}
                    </div>
                  );
                })()}
              </div>
              <button onClick={() => { setModalOpen(false); setSelectedBalita(null); }} className="text-slate-400 hover:text-rose-500 text-2xl leading-none">&times;</button>
            </div>

            <div className="flex items-center justify-end mb-2">
              <button onClick={() => { if (chartInst.current) chartInst.current.resetZoom(); }} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500 transition hover:border-emerald-400 hover:text-emerald-600 hover:shadow-sm">
                <span className="material-symbols-outlined text-sm">zoom_out_map</span>
                Reset Zoom
              </button>
            </div>

            {/* MODIFIKASI: Mengunci tinggi wadah grafik secara eksplisit menggunakan h-[280px] sm:h-[420px] agar di HP tidak gepeng */}
            <div className="rounded-xl border border-slate-100 bg-white p-2 sm:p-4 shadow-sm mb-6 h-[280px] sm:h-[420px] relative w-full">
              <canvas ref={chartRef} />
            </div>

            {riwayat.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-4">Belum ada riwayat pemeriksaan</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-100">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200/60 bg-slate-50/50 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                      <th className="py-3 px-4 whitespace-nowrap">Tgl Periksa</th>
                      <th className="py-3 px-4 text-center whitespace-nowrap">Umur (Bln)</th>
                      <th className="py-3 px-4 text-center whitespace-nowrap">Berat (kg)</th>
                      <th className="py-3 px-4 text-center whitespace-nowrap">Tinggi (cm)</th>
                      <th className="py-3 px-4 text-center whitespace-nowrap">Tensi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {riwayat.map((r) => (
                      <tr key={r.id_pemeriksaan} className="border-b border-slate-100/80 hover:bg-slate-50/50 transition-colors">
                        <td className="py-3 px-4 whitespace-nowrap text-slate-700 font-medium">{new Date(r.tgl_periksa).toLocaleDateString("id-ID")}</td>
                        <td className="py-3 px-4 text-center whitespace-nowrap text-slate-600 font-mono">{getAgeMonths(selectedBalita.tgl_lahir, r.tgl_periksa)}</td>
                        <td className="py-3 px-4 text-center whitespace-nowrap text-slate-800 font-semibold">{r.berat_badan}</td>
                        <td className="py-3 px-4 text-center whitespace-nowrap text-slate-600">{r.tinggi_badan}</td>
                        <td className="py-3 px-4 text-center whitespace-nowrap text-slate-400">{r.tekanan_darah || "-"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
      {registerModalOpen && (
        <div className="animate-modal-in fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4" onClick={() => setRegisterModalOpen(false)}>
          <div className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-black text-slate-900 flex items-center gap-2">
                <span className="h-4 w-1.5 rounded-full bg-[#0fb478]" />
                Daftarkan Balita Anda
              </h3>
              <button onClick={() => setRegisterModalOpen(false)} className="text-slate-400 hover:text-rose-500 text-2xl leading-none">&times;</button>
            </div>
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-1">Nama Balita</label>
                <input type="text" value={regForm.nama_balita} onChange={(e) => setRegForm({...regForm, nama_balita: e.target.value})} className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm outline-none focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10" required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-1">Tanggal Lahir</label>
                  <input type="date" value={regForm.tgl_lahir} onChange={(e) => setRegForm({...regForm, tgl_lahir: e.target.value})} className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm outline-none focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 [color-scheme:light]" required />
                </div>
                <div>
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-1">Jenis Kelamin</label>
                  <select value={regForm.jenis_kelamin} onChange={(e) => setRegForm({...regForm, jenis_kelamin: e.target.value})} className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm outline-none focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10" required>
                    <option value="">Pilih</option>
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-1">Lingkungan (Posyandu)</label>
                <select value={regForm.lingkungan} onChange={(e) => setRegForm({...regForm, lingkungan: e.target.value})} className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-2.5 text-sm outline-none focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10" required>
                  <option value="">Pilih Lingkungan</option>
                  <option value="Lingkungan Subur">Lingkungan Subur</option>
                  <option value="Lingkungan Mukti">Lingkungan Mukti</option>
                </select>
              </div>
              <button type="submit" className="mt-4 w-full rounded-xl bg-[#0fb478] py-3 text-sm font-bold text-white shadow-md shadow-emerald-600/10 transition-all hover:bg-[#0d9e69] active:scale-[0.98]">Simpan Data Balita</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}