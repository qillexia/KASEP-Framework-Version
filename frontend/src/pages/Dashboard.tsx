import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import { apiGetDashboard, apiGetPemeriksaan, apiGetJadwal, getUser, apiGetBalita } from "../services/api";
import type { DashboardStats, Pemeriksaan, Jadwal } from "../types";

const STATUS_COLORS: Record<string, string> = {
  Normal: "#10b981",
  Kurang: "#f59e0b",
  Stunting: "#b91c1c",
  "Belum diperiksa": "#94a3b8",
};

const STATUS_LABELS: Record<string, string> = {
  Normal: "Normal",
  Kurang: "Kurang",
  Stunting: "Stunting",
  "Belum diperiksa": "Belum Diperiksa",
};

function arcPath(start: number, end: number): string {
  const cx = 60, cy = 60, r = 50;
  const toRad = (deg: number) => ((deg - 90) * Math.PI) / 180;
  const x1 = cx + r * Math.cos(toRad(start));
  const y1 = cy + r * Math.sin(toRad(start));
  const x2 = cx + r * Math.cos(toRad(end));
  const y2 = cy + r * Math.sin(toRad(end));
  const large = end - start > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
}

function statusColor(s?: string): string {
  if (!s) return "text-slate-400";
  if (s.includes("Normal") || s.includes("Baik")) return "text-emerald-600";
  if (s.includes("Kurang")) return "text-amber-500";
  if (s.includes("Buruk") || s.includes("Pendek")) return "text-rose-500";
  return "text-slate-400";
}

function statusBg(s?: string): string {
  if (!s) return "bg-slate-50 border-slate-200";
  if (s.includes("Normal") || s.includes("Baik")) return "bg-emerald-50 border-emerald-200/30";
  if (s.includes("Kurang")) return "bg-amber-50 border-amber-200/30";
  if (s.includes("Buruk") || s.includes("Pendek")) return "bg-rose-50 border-rose-200/30";
  return "bg-slate-50 border-slate-200";
}

export default function Dashboard() {
  const [activeMenu, setActiveMenu] = useState("Dashboard");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [pemeriksaanList, setPemeriksaanList] = useState<Pemeriksaan[]>([]);
  const [semuaJadwal, setSemuaJadwal] = useState<(Jadwal & { daysLeft: number })[]>([]);
  const [ortuTimbangan, setOrtuTimbangan] = useState<number | null>(null);

  useEffect(() => {
    apiGetDashboard()
      .then(setStats)
      .catch(() => {})
      .finally(() => setLoading(false));

    if (getUser()?.role === "ortu") {
      Promise.all([apiGetBalita(), apiGetPemeriksaan()]).then(([balita, pemeriksaan]) => {
        const parentName = (getUser()?.nama || "").trim().toLowerCase();
        const myKids = balita.filter((b: any) => (b.nama_ortu || "").trim().toLowerCase() === parentName);
        if (myKids.length === 0) {
          setOrtuTimbangan(0);
        } else {
          const thisMonth = new Date().toISOString().slice(0, 7);
          const measuredKids = new Set();
          pemeriksaan.forEach((p: Pemeriksaan) => {
            if (p.tgl_periksa && p.tgl_periksa.startsWith(thisMonth)) {
              measuredKids.add(p.id_balita);
            }
          });
          let count = 0;
          myKids.forEach((k: any) => {
            if (measuredKids.has(k.id_balita)) count++;
          });
          setOrtuTimbangan(Math.round((count / myKids.length) * 100));
        }
        
        const myKidsIds = new Set(myKids.map((k: any) => k.id_balita));
        const myKidsPemeriksaan = pemeriksaan.filter((p: Pemeriksaan) => myKidsIds.has(p.id_balita));
        setPemeriksaanList(myKidsPemeriksaan.slice(0, 5));
      }).catch(() => {});
    } else {
      apiGetPemeriksaan().then((d) => setPemeriksaanList(d.slice(0, 5))).catch(() => {});
    }
    apiGetJadwal().then((d) => {
      const now = new Date();
      const upcoming = d
        .filter((j) => new Date(j.tgl_pelaksanaan || j.tgl || "") >= now)
        .map((j) => {
          const tgl = new Date(j.tgl_pelaksanaan || j.tgl || "");
          return { ...j, daysLeft: Math.ceil((tgl.getTime() - Date.now()) / 86400000) };
        });
      setSemuaJadwal(upcoming);
    }).catch(() => {});
  }, []);

  const handleMenuChange = (name: string, hash: string) => {
    setActiveMenu(name);
    window.location.hash = hash;
    setMobileSidebarOpen(false);
  };

  const totalBalita = stats?.total_balita ?? 0;
  const waspada = stats?.status_waspada ?? 0;
  const timbangan = stats?.timbangan_persen ?? 0;
  const statusDist = stats?.status_dist ?? {};
  const distKeys = Object.keys(statusDist);
  const distTotal = distKeys.reduce((s, k) => s + statusDist[k], 0);

  const donutArcs: { key: string; d: string; color: string }[] = [];
  if (distTotal > 0) {
    let cumulative = 0;
    for (const key of distKeys) {
      const pct = statusDist[key] / distTotal;
      const start = cumulative * 360;
      cumulative += pct;
      const end = cumulative * 360;
      donutArcs.push({ key, d: arcPath(start, end), color: STATUS_COLORS[key] || "#94a3b8" });
    }
  }

  const isKader = getUser()?.role === "kader" || getUser()?.role === "admin";
  const isOrtu = getUser()?.role === "ortu";

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800">
      <Sidebar activeMenu={activeMenu} onMenuChange={handleMenuChange} isMobileOpen={mobileSidebarOpen} onMobileClose={() => setMobileSidebarOpen(false)} />

      <main className="flex-1 lg:pl-64">
        <header className="flex flex-wrap items-center gap-3 border-b border-slate-200/60 bg-white/50 px-4 py-4 sm:px-8 sm:py-5">
          <button onClick={() => setMobileSidebarOpen(true)} className="flex items-center justify-center rounded-lg border border-slate-200/60 bg-white p-2 text-slate-600 lg:hidden">
            <span className="material-symbols-outlined text-xl">menu</span>
          </button>
          <div className="flex-1">
            <h1 className="text-xl font-bold tracking-tight text-slate-900">
              Halo, {getUser()?.nama || "Kader"}!
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Monitoring Kesehatan Balita — Kelurahan Windusengkahan
            </p>
          </div>
        </header>

        <div className="space-y-5 p-6 sm:p-8" data-aos="fade-up">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" data-aos="fade-up">
            <div className="relative overflow-hidden rounded-xl border border-slate-200/60 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <div className="absolute right-0 top-0 h-20 w-20 translate-x-6 -translate-y-6 rounded-full bg-emerald-500/5" />
              <span className="material-symbols-outlined mb-2 text-3xl text-emerald-500">calendar_month</span>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Jadwal Terdekat</p>
              {stats?.jadwal_terdekat ? (
                <p className="mt-2 text-base font-bold leading-snug text-slate-900">
                  {stats.jadwal_terdekat.nama_posyandu}
                  <br />
                  <span className="text-xs font-normal text-slate-400">
                    {new Date(stats.jadwal_terdekat.tgl_pelaksanaan).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long" })}
                  </span>
                </p>
              ) : (
                <p className="mt-0.5 text-base font-bold text-slate-400">Belum Ada</p>
              )}
            </div>

            {!isOrtu && (
              <div className="relative overflow-hidden rounded-xl border border-slate-200/60 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                <div className="absolute right-0 top-0 h-20 w-20 translate-x-6 -translate-y-6 rounded-full bg-emerald-500/5" />
                <span className="material-symbols-outlined mb-2 text-3xl text-emerald-500">group</span>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Balita</p>
                <p className="mt-2 text-xl font-bold text-slate-900">{loading ? "-" : `${totalBalita}`}</p>
                <p className="mt-1 text-xs text-slate-400">anak terdaftar</p>
              </div>
            )}

            {!isOrtu && (
              <div className="relative overflow-hidden rounded-xl border border-slate-200/60 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                <div className="absolute right-0 top-0 h-20 w-20 translate-x-6 -translate-y-6 rounded-full bg-orange-500/5" />
                <span className="material-symbols-outlined mb-2 text-3xl text-orange-400">warning</span>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Status Waspada</p>
                <p className="mt-2 text-xl font-bold text-orange-500">{loading ? "-" : `${waspada}`}</p>
                <p className="mt-1 text-xs text-slate-400">anak perlu perhatian</p>
              </div>
            )}

            <div className="relative overflow-hidden rounded-xl border border-slate-200/60 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
              <div className="absolute right-0 top-0 h-20 w-20 translate-x-6 -translate-y-6 rounded-full bg-emerald-500/5" />
              <span className="material-symbols-outlined mb-2 text-3xl text-emerald-500">monitoring</span>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Timbangan Bulan Ini</p>
              <p className="mt-2 text-xl font-bold text-slate-900">{loading ? "-" : `${isOrtu ? (ortuTimbangan ?? 0) : timbangan}%`}</p>
              <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100">
                <div className="h-1.5 rounded-full bg-emerald-500 transition-all duration-700" style={{ width: `${isOrtu ? (ortuTimbangan ?? 0) : timbangan}%` }} />
              </div>
            </div>

            {isOrtu && (
              <>
                <button onClick={() => handleMenuChange("Kalkulator Z-Score", "zscore")} className="relative overflow-hidden rounded-xl border border-slate-200/60 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-400/60 hover:shadow-md text-left group">
                  <div className="absolute right-0 top-0 h-20 w-20 translate-x-6 -translate-y-6 rounded-full bg-[#0fb478]/5 transition-transform group-hover:scale-110" />
                  <span className="material-symbols-outlined mb-2 text-3xl text-[#0fb478]">calculate</span>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Pintasan</p>
                  <p className="mt-2 text-lg font-bold text-slate-900">Kalkulator Z-Score</p>
                  <p className="mt-1 text-xs text-slate-400">Hitung gizi mandiri</p>
                </button>
                <button onClick={() => handleMenuChange("Riwayat Pemeriksaan", "pemeriksaan-riwayat")} className="relative overflow-hidden rounded-xl border border-slate-200/60 bg-white p-5 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-sky-400/60 hover:shadow-md text-left group">
                  <div className="absolute right-0 top-0 h-20 w-20 translate-x-6 -translate-y-6 rounded-full bg-sky-500/5 transition-transform group-hover:scale-110" />
                  <span className="material-symbols-outlined mb-2 text-3xl text-sky-500">history</span>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Pintasan</p>
                  <p className="mt-2 text-lg font-bold text-slate-900">Riwayat Pemeriksaan</p>
                  <p className="mt-1 text-xs text-slate-400">Pantau kurva anak</p>
                </button>
              </>
            )}
          </div>


          <div className={`grid gap-5 ${!isOrtu ? "lg:grid-cols-[1.2fr_1fr_1fr]" : "lg:grid-cols-2"}`} data-aos="fade-up" data-aos-delay="100">
            {!isOrtu && (
              <div className="rounded-xl border border-slate-200/60 bg-white/70 p-5 shadow-sm">
                <div className="mb-4 flex items-center gap-2">
                  <span className="h-3.5 w-1 rounded-full bg-emerald-500" />
                  <h3 className="text-base font-bold text-slate-800">Distribusi Status Gizi</h3>
                </div>

                {distTotal > 0 ? (
                  <div className="flex flex-col items-center gap-4">
                    <div className="relative">
                      <svg viewBox="0 0 120 120" className="h-60 w-60 sm:h-80 sm:w-80">
                        {donutArcs.map((a) => (
                          <path key={a.key} d={a.d} fill={a.color} />
                        ))}
                        <circle cx="60" cy="60" r="32" className="fill-white" />
                      </svg>
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                        <div className="text-center">
                          <p className="text-xl font-bold text-slate-800">{distTotal}</p>
                          <p className="text-xs text-slate-400">Diperiksa</p>
                        </div>
                      </div>
                    </div>
                    <div className="grid w-full grid-cols-2 gap-2">
                      {distKeys.map((key) => (
                        <div key={key} className="flex items-center gap-2.5 rounded-lg border border-slate-200/40 bg-white/50 px-3.5 py-2">
                          <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: STATUS_COLORS[key] || "#94a3b8" }} />
                          <span className="text-sm font-medium text-slate-600">{STATUS_LABELS[key] || key}</span>
                          <span className="ml-auto text-sm font-bold text-slate-800">{statusDist[key]}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-center rounded-lg border border-dashed border-slate-200/60 bg-white/50" style={{ height: "200px" }}>
                    <div className="text-center">
                      <span className="material-symbols-outlined text-4xl text-slate-300">pie_chart</span>
                      <p className="mt-2 text-sm text-slate-400">Belum ada data</p>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="rounded-xl border border-slate-200/60 bg-white/70 p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2">
                <span className="h-3.5 w-1 rounded-full bg-violet-500" />
                <h3 className="text-base font-bold text-slate-800">Pemeriksaan Terakhir</h3>
              </div>
              {pemeriksaanList.length > 0 ? (
                <div className="space-y-2.5">
                  {pemeriksaanList.map((p, i) => (
                    <div key={p.id_pemeriksaan || i} className="flex items-center gap-3 rounded-lg border border-slate-200/40 bg-white/50 px-4 py-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-sm font-bold text-emerald-600">
                        {p.nama_balita?.charAt(0) || "?"}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-slate-800 truncate">{p.nama_balita}</p>
                        <p className="text-xs text-slate-400">{new Date(p.tgl_periksa).toLocaleDateString("id-ID")}</p>
                      </div>
                      <span className={`inline-block shrink-0 rounded-full border px-3 py-0.5 text-xs font-bold ${statusBg(p.status_gizi)} ${statusColor(p.status_gizi)}`}>
                        {p.status_gizi && p.status_gizi !== "0" ? p.status_gizi : "-"}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-200/60 bg-white/50 py-10">
                  <span className="material-symbols-outlined text-4xl text-slate-300">stethoscope</span>
                  <p className="mt-2 text-sm text-slate-400">Belum ada pemeriksaan</p>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200/60 bg-white/70 p-5 shadow-sm">
                <div className="mb-4 flex items-center gap-2">
                  <span className="h-3.5 w-1 rounded-full bg-sky-500" />
                  <h3 className="text-base font-bold text-slate-800">Jadwal Posyandu</h3>
                </div>
                <div className="space-y-2.5 max-h-[280px] overflow-y-auto custom-scrollbar">
                  {semuaJadwal.length > 0 ? (
                    semuaJadwal.slice(0, 4).map((jadwal, i) => {
                      const tgl = new Date(jadwal.tgl_pelaksanaan || jadwal.tgl || "");
                      return (
                        <div key={jadwal.id_jadwal || i} className="flex items-center gap-3 rounded-lg border border-slate-200/40 bg-white/50 px-4 py-3">
                          <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg bg-sky-50 text-center leading-tight">
                            <span className="text-xs font-bold text-sky-600">{tgl.getDate()}</span>
                            <span className="text-[10px] font-bold uppercase text-sky-400">{tgl.toLocaleDateString("id-ID", { month: "short" })}</span>
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-bold text-slate-800 truncate">{jadwal.nama_posyandu || jadwal.nama}</p>
                            <p className="text-xs text-slate-400">{jadwal.lingkungan}</p>
                          </div>
                          {jadwal.daysLeft <= 7 && jadwal.daysLeft >= 0 && (
                            <span className="shrink-0 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-600">{jadwal.daysLeft === 0 ? "Hari ini" : `${jadwal.daysLeft} hr`}</span>
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-center py-6 text-sm text-slate-400">Belum ada jadwal</div>
                  )}
                </div>
              </div>

              <div className="rounded-xl border border-emerald-300/40 bg-gradient-to-br from-emerald-50 to-emerald-100/50 p-5">
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-xl text-emerald-600">lightbulb</span>
                  <div>
                    <h4 className="text-sm font-bold text-emerald-700">{isOrtu ? "Tips Orang Tua" : "Tips Kader"}</h4>
                    <p className="mt-1 text-sm leading-relaxed text-emerald-600/80">
                      {isOrtu 
                        ? <>Pastikan Anda selalu membawa <strong className="text-emerald-700">Buku KIA</strong> anak ke Posyandu setiap bulan untuk memantau tumbuh kembangnya dengan akurat.</>
                        : <>Pastikan orang tua selalu membawa <strong className="text-emerald-700">Buku KIA</strong> saat pemeriksaan untuk pencatatan gizi yang akurat.</>
                      }
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {isKader && (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4" data-aos="fade-up" data-aos-delay="150">
              <button onClick={() => { window.location.hash = "#pemeriksaan-input"; }} className="flex items-center gap-4 rounded-xl border border-slate-200/60 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md active:scale-[0.98]">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-500">
                  <span className="material-symbols-outlined text-2xl">stethoscope</span>
                </div>
                <div className="text-left">
                  <p className="text-sm font-bold text-slate-800">Input</p>
                  <p className="text-xs text-slate-400">Pemeriksaan</p>
                </div>
              </button>
              <button onClick={() => { window.location.hash = "#zscore"; }} className="flex items-center gap-4 rounded-xl border border-slate-200/60 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md active:scale-[0.98]">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-sky-50 text-sky-500">
                  <span className="material-symbols-outlined text-2xl">calculate</span>
                </div>
                <div className="text-left">
                  <p className="text-sm font-bold text-slate-800">Z-Score</p>
                  <p className="text-xs text-slate-400">Kalkulator</p>
                </div>
              </button>
              <button onClick={() => { window.location.hash = "#data-balita"; }} className="flex items-center gap-4 rounded-xl border border-slate-200/60 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md active:scale-[0.98]">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-500">
                  <span className="material-symbols-outlined text-2xl">group</span>
                </div>
                <div className="text-left">
                  <p className="text-sm font-bold text-slate-800">Data</p>
                  <p className="text-xs text-slate-400">Balita</p>
                </div>
              </button>
              <button onClick={() => { window.location.hash = "#laporan-posyandu"; }} className="flex items-center gap-4 rounded-xl border border-slate-200/60 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-emerald-200 hover:shadow-md active:scale-[0.98]">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-500">
                  <span className="material-symbols-outlined text-2xl">bar_chart</span>
                </div>
                <div className="text-left">
                  <p className="text-sm font-bold text-slate-800">Laporan</p>
                  <p className="text-xs text-slate-400">Posyandu</p>
                </div>
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
