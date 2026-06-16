import { useState } from "react";
import Sidebar from "../components/Sidebar";

const indikatorOpt = [
  { value: "bbu", label: "Berat Badan menurut Umur (BB/U)" },
  { value: "tbu", label: "Tinggi Badan menurut Umur (TB/U)" },
];

const dataRujukan: Record<string, Record<number, { "-1": number; median: number; "1": number }>> = {
  bbu: {
    0: { "-1": 2.9, median: 3.3, "1": 3.9 },
    6: { "-1": 7.1, median: 7.9, "1": 8.8 },
    11: { "-1": 8.4, median: 9.4, "1": 10.5 },
    26: { "-1": 11.2, median: 12.5, "1": 14.1 },
    40: { "-1": 12.7, median: 14.3, "1": 16.2 },
    60: { "-1": 16.0, median: 18.3, "1": 21.0 },
  },
  tbu: {
    0: { "-1": 48.0, median: 49.9, "1": 51.8 },
    6: { "-1": 65.5, median: 67.6, "1": 69.8 },
    11: { "-1": 72.2, median: 74.5, "1": 76.9 },
    26: { "-1": 85.6, median: 88.8, "1": 92.0 },
    40: { "-1": 94.9, median: 98.4, "1": 101.8 },
    60: { "-1": 105.3, median: 110.0, "1": 114.6 },
  },
};

type Hasil = {
  zscore: number;
  status: string;
  glowClass: string;
  icon: string;
  median: number;
  sdMinus1: number;
  sdPlus1: number;
  simpangBaku: number;
};

export default function ZScore() {
  const [activeMenu, setActiveMenu] = useState("Kalkulator Z-Score");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [indikator, setIndikator] = useState("bbu");
  const [tglLahir, setTglLahir] = useState("");
  const [umur, setUmur] = useState("");
  const [nilaiAktual, setNilaiAktual] = useState("");
  const [hasil, setHasil] = useState<Hasil | null>(null);

  const handleMenuChange = (name: string, hash: string) => {
    setActiveMenu(name);
    window.location.hash = hash;
    setMobileSidebarOpen(false);
  };

  const handleTglLahirChange = (val: string) => {
    setTglLahir(val);
    if (val) {
      const birth = new Date(val);
      const today = new Date();
      const diff = (today.getTime() - birth.getTime()) / (1000 * 60 * 60 * 24);
      const months = Math.round(diff / 30.4375);
      setUmur(months > 0 ? String(months) : "0");
    }
  };

  const handleHitung = (e: React.FormEvent) => {
    e.preventDefault();
    const u = parseInt(umur);
    const aktual = parseFloat(nilaiAktual);
    if (isNaN(u) || isNaN(aktual)) return;

    const rujukan = dataRujukan[indikator];
    const keys = Object.keys(rujukan).map(Number).sort((a, b) => a - b);
    let dataUmur = rujukan[u];

    if (!dataUmur) {
      if (u < keys[0] || u > keys[keys.length - 1]) return;
      let lower = keys[0], upper = keys[keys.length - 1];
      for (let i = 0; i < keys.length - 1; i++) {
        if (u > keys[i] && u < keys[i + 1]) { lower = keys[i]; upper = keys[i + 1]; break; }
      }
      const fraction = (u - lower) / (upper - lower);
      dataUmur = {
        "-1": rujukan[lower]["-1"] + (rujukan[upper]["-1"] - rujukan[lower]["-1"]) * fraction,
        median: rujukan[lower].median + (rujukan[upper].median - rujukan[lower].median) * fraction,
        "1": rujukan[lower]["1"] + (rujukan[upper]["1"] - rujukan[lower]["1"]) * fraction,
      };
    }

    const median = dataUmur.median;
    const sdMinus1 = dataUmur["-1"];
    const sdPlus1 = dataUmur["1"];
    let simpangBaku: number;
    if (aktual > median) simpangBaku = sdPlus1 - median;
    else if (aktual < median) simpangBaku = median - sdMinus1;
    else simpangBaku = 1;

    const zscore = (aktual - median) / simpangBaku;

    let status: string;
    let glowClass: string;
    let icon: string;

    if (indikator === "bbu") {
      if (zscore < -3) { status = "Gizi Buruk"; glowClass = "text-rose-500"; icon = "error"; }
      else if (zscore < -2) { status = "Gizi Kurang"; glowClass = "text-amber-500"; icon = "warning"; }
      else if (zscore <= 1) { status = "Gizi Baik (Normal)"; glowClass = "text-emerald-500"; icon = "check_circle"; }
      else if (zscore <= 3) { status = "Risiko Berat Badan Lebih"; glowClass = "text-amber-500"; icon = "warning"; }
      else { status = "Sangat Gemuk / Obesitas (Abnormal)"; glowClass = "text-rose-500"; icon = "error"; }
    } else {
      if (zscore < -3) { status = "Sangat Pendek (Severely Stunted)"; glowClass = "text-rose-500"; icon = "error"; }
      else if (zscore < -2) { status = "Pendek (Stunted)"; glowClass = "text-amber-500"; icon = "warning"; }
      else if (zscore <= 3) { status = "Normal"; glowClass = "text-emerald-500"; icon = "check_circle"; }
      else { status = "Tinggi Abnormal"; glowClass = "text-rose-500"; icon = "error"; }
    }

    setHasil({ zscore, status, glowClass, icon, median, sdMinus1, sdPlus1, simpangBaku });
  };

  const zPercent = hasil ? Math.max(0, Math.min(100, ((hasil.zscore + 4) / 8) * 100)) : 50;

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800">
      <Sidebar activeMenu={activeMenu} onMenuChange={handleMenuChange} isMobileOpen={mobileSidebarOpen} onMobileClose={() => setMobileSidebarOpen(false)} />

      <main className="flex-1 lg:pl-64">
        <header className="flex flex-wrap items-center gap-3 border-b border-slate-200/60 bg-white/50 px-4 py-4 sm:px-8 sm:py-5">
          <button onClick={() => setMobileSidebarOpen(true)} className="flex items-center justify-center rounded-lg border border-slate-200/60 bg-white p-2 text-slate-600 lg:hidden">
            <span className="material-symbols-outlined text-xl">menu</span>
          </button>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">Kalkulator Z-Score</h2>
            <p className="text-sm text-slate-500 mt-0.5">Hitung status gizi anak berdasarkan standar deviasi rujukan</p>
          </div>
        </header>

        <div className="p-8" data-aos="fade-up">
          <div className="grid gap-6 lg:grid-cols-[1fr_1fr]" data-aos="fade-up" data-aos-delay="50">
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <h3 className="text-base font-black text-slate-900 mb-6 flex items-center gap-2">
                <span className="h-4 w-1 rounded-full bg-emerald-500" />
                Parameter Perhitungan
              </h3>
              <form onSubmit={handleHitung} className="space-y-5">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Indikator</label>
                  <div className="relative">
                    <select value={indikator} onChange={(e) => setIndikator(e.target.value)}
                      className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 pr-10 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10">
                      {indikatorOpt.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                    <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Tanggal Lahir (Opsional)</label>
                  <input type="date" value={tglLahir} onChange={(e) => handleTglLahirChange(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 [color-scheme:light]" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Umur (Bulan)</label>
                    <input type="number" value={umur} onChange={(e) => setUmur(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" placeholder="Cth: 11" required />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Nilai Aktual ({indikator === "bbu" ? "kg" : "cm"})</label>
                    <input type="number" step="0.1" value={nilaiAktual} onChange={(e) => setNilaiAktual(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" placeholder="Cth: 5.0" required />
                  </div>
                </div>

                <button type="submit" className="w-full rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-white shadow-md shadow-emerald-600/10 transition-all hover:bg-emerald-600 active:scale-[0.98]">
                  Hitung Z-Score
                </button>
              </form>
            </div>

            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <h3 className="text-base font-black text-slate-900 mb-6 flex items-center gap-2">
                <span className="h-4 w-1 rounded-full bg-emerald-500" />
                Hasil Analisis
              </h3>
              {hasil ? (
                <div className="space-y-6">
                  <div className="text-center">
                    <div className={`text-5xl font-extrabold tracking-tight ${hasil.glowClass} transition-all`}>
                      {hasil.zscore.toFixed(2)}
                    </div>
                    <div className="mt-3 inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-bold uppercase tracking-wider shadow-sm backdrop-blur-sm"
                      style={{
                        backgroundColor: `${hasil.glowClass === "text-emerald-500" ? "#d1fae5" : hasil.glowClass === "text-amber-500" ? "#fef3c7" : "#ffe4e6"}`,
                        color: hasil.glowClass === "text-emerald-500" ? "#059669" : hasil.glowClass === "text-amber-500" ? "#d97706" : "#e11d48",
                        borderColor: `${hasil.glowClass === "text-emerald-500" ? "#a7f3d0" : hasil.glowClass === "text-amber-500" ? "#fde68a" : "#fecdd3"}`,
                      }}>
                      <span className="material-symbols-outlined text-sm">{hasil.icon}</span>
                      {hasil.status}
                    </div>
                  </div>

                  <div className="px-4">
                    <div className="relative h-2 w-full rounded-full"
                      style={{ background: "linear-gradient(to right, #ef4444, #f59e0b, #10b981, #f59e0b, #ef4444)" }}>
                      <div className="absolute top-[-6px] h-5 w-1 rounded-full bg-white shadow-lg transition-all duration-700" style={{ left: `${zPercent}%` }} />
                    </div>
                    <div className="flex justify-between mt-3 text-[10px] font-bold text-slate-400 tracking-wider">
                      <span>BURUK (-3)</span>
                      <span>NORMAL (0)</span>
                      <span>OBESITAS (+3)</span>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-3 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-sm">info</span>
                      Detail Rujukan Standar
                    </h4>
                    <div className="grid grid-cols-2 gap-2.5">
                      {[
                        { label: "Median Baku", value: hasil.median.toFixed(2) },
                        { label: "Nilai -1 SD", value: hasil.sdMinus1.toFixed(2) },
                        { label: "Nilai +1 SD", value: hasil.sdPlus1.toFixed(2) },
                        { label: "Simpang Baku", value: hasil.simpangBaku.toFixed(2) },
                      ].map((d) => (
                        <div key={d.label} className="rounded-xl border border-emerald-100/60 bg-white/80 px-3.5 py-2.5 transition-all hover:border-emerald-200 hover:shadow-sm">
                          <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-0.5">{d.label}</div>
                          <div className="text-sm font-extrabold text-slate-800">{d.value}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50 p-12 text-center">
                  <span className="material-symbols-outlined text-5xl text-slate-300">monitoring</span>
                  <p className="mt-3 text-sm font-bold text-slate-400">Belum ada hasil</p>
                  <p className="text-xs text-slate-300 mt-1">Isi form di samping untuk melihat hasil analisis.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
