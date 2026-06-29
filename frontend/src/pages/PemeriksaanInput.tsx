import { useState, useEffect, useRef, useCallback } from "react";
import Sidebar from "../components/Sidebar";
import { apiGetBalita, apiSavePemeriksaan } from "../services/api";
import type { Balita } from "../types";
import { Html5Qrcode } from "html5-qrcode";

const umurLabel = (tgl_lahir: string): string => {
  const bulan = Math.floor((Date.now() - new Date(tgl_lahir).getTime()) / (30.44 * 86400000));
  if (bulan < 24) return `${bulan} bulan`;
  return `${Math.floor(bulan / 12)} tahun`;
};

const emptyForm = { tgl_periksa: new Date().toISOString().slice(0, 10), berat_badan: "", tinggi_badan: "", lingkar_lengan: "", lingkar_perut: "", tekanan_darah: "", catatan: "" };

export default function PemeriksaanInput() {
  const [activeMenu, setActiveMenu] = useState("Input Pemeriksaan");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [balitaList, setBalitaList] = useState<Balita[]>([]);
  const [search, setSearch] = useState("");
  const [mode, setMode] = useState<"scan" | "search">("search");
  const [scanning, setScanning] = useState(false);
  const [selectedBalita, setSelectedBalita] = useState<Balita | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [msg, setMsg] = useState("");
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const scanContainer = useRef<HTMLDivElement>(null);

  const handleMenuChange = (name: string, hash: string) => {
    setActiveMenu(name);
    window.location.hash = hash;
    setMobileSidebarOpen(false);
  };

  const fetchData = useCallback(() => {
    apiGetBalita().then(setBalitaList).catch(() => {});
  }, []);

  useEffect(fetchData, [fetchData]);

  const stopScanner = useCallback(async () => {
    if (scannerRef.current) {
      // eslint-disable-next-line no-empty
      try { await scannerRef.current.stop(); } catch {}
      scannerRef.current = null;
    }
    setScanning(false);
  }, []);

  useEffect(() => {
    return () => { stopScanner(); };
  }, [stopScanner]);

  const startScanner = useCallback(async () => {
    if (!scanContainer.current) return;
    await stopScanner();
    const scanner = new Html5Qrcode("qr-reader");
    scannerRef.current = scanner;
    setScanning(true);
    try {
      await scanner.start(
        { facingMode: "environment" },
        // Memperbesar ukuran kotak target scan (qrbox) dari 250 menjadi 350 agar seimbang dengan container baru
        { fps: 10, qrbox: { width: 350, height: 350 } },
        (decodedText) => {
          const id = parseInt(decodedText.trim());
          const found = balitaList.find((b) => b.id_balita === id);
          if (found) {
            setSelectedBalita(found);
            setForm(emptyForm);
            setMsg("");
          } else {
            setMsg(`Balita dengan ID ${decodedText} tidak ditemukan.`);
          }
          stopScanner();
        },
        () => {},
      );
    } catch {
      setScanning(false);
      setMsg("Gagal mengakses kamera. Periksa izin kamera.");
    }
  }, [balitaList, stopScanner]);

  const handleSelectBalita = (b: Balita) => {
    setSelectedBalita(b);
    setForm(emptyForm);
    setMsg("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBalita) return;
    try {
      await apiSavePemeriksaan({ id_balita: selectedBalita.id_balita, ...form });
      setMsg("Pemeriksaan berhasil disimpan!");
      setSelectedBalita(null);
      setForm(emptyForm);
    } catch {
      setMsg("Gagal menyimpan pemeriksaan.");
    }
  };

  const filtered = balitaList.filter((b) =>
    (b.nama_balita || "").toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800">
      <Sidebar activeMenu={activeMenu} onMenuChange={handleMenuChange} isMobileOpen={mobileSidebarOpen} onMobileClose={() => setMobileSidebarOpen(false)} />

      <main className="flex-1 lg:pl-64">
        <header className="flex flex-wrap items-center gap-3 border-b border-slate-200/60 bg-white/50 px-4 py-4 sm:px-8 sm:py-5">
          <button onClick={() => setMobileSidebarOpen(true)} className="flex items-center justify-center rounded-lg border border-slate-200/60 bg-white p-2 text-slate-600 lg:hidden">
            <span className="material-symbols-outlined text-xl">menu</span>
          </button>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">Input Pemeriksaan</h2>
            <p className="text-sm text-slate-500 mt-0.5">Catat pemeriksaan balita di Posyandu</p>
          </div>
        </header>

        <div className="p-8 space-y-5" data-aos="fade-up">
          {msg && (
            <div className={`rounded-xl border px-4 py-3 text-sm font-semibold flex items-center justify-between ${
              msg.includes("berhasil") ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-rose-50 border-rose-200 text-rose-700"
            }`}>
              <span>{msg}</span>
              <button onClick={() => setMsg("")} className={msg.includes("berhasil") ? "text-emerald-400 hover:text-emerald-600" : "text-rose-400 hover:text-rose-600"}>&times;</button>
            </div>
          )}

          <div className="flex gap-3">
            <button onClick={() => { stopScanner(); setMode("scan"); setTimeout(startScanner, 100); }}
              className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition-all ${
                mode === "scan" ? "bg-emerald-500 text-white shadow-md shadow-emerald-600/10" : "border border-slate-200 bg-white text-slate-500 hover:border-emerald-400 hover:bg-emerald-50/30"
              }`}>
              <span className="material-symbols-outlined text-lg">qr_code_scanner</span>
              Scan QR
            </button>
            <button onClick={() => { stopScanner(); setMode("search"); }}
              className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-bold transition-all ${
                mode === "search" ? "bg-emerald-500 text-white shadow-md shadow-emerald-600/10" : "border border-slate-200 bg-white text-slate-500 hover:border-emerald-200"
              }`}>
              <span className="material-symbols-outlined text-lg">search</span>
              Cari Manual
            </button>
          </div>

          {mode === "scan" && (
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <h3 className="text-sm font-black text-slate-900 mb-4 flex items-center gap-2">
                <span className="h-3.5 w-1 rounded-full bg-emerald-500" />
                Arahkan Kamera ke QR Code Balita
              </h3>
              {/* - Mengubah max-w-md menjadi max-w-2xl untuk memperbesar ukuran visual preview 
                - Menambahkan [&_video]:-scale-x-100 untuk membalikkan (mirror) sumbu X video kamera
                - Menambahkan [&_video]:!w-full agar video melebar sempurna mengikuti resolusi container yang baru
              */}
              <div ref={scanContainer} id="qr-reader" className="mx-auto max-w-2xl overflow-hidden rounded-xl border border-slate-200 [&_video]:-scale-x-100 [&_video]:!w-full" />
              {scanning && (
                <p className="mt-3 text-center text-xs text-slate-400">Menunggu QR Code terdeteksi...</p>
              )}
            </div>
          )}

          {mode === "search" && (
            <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">
              <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 placeholder-slate-400"
                placeholder="Ketik nama balita..." autoFocus />
              {filtered.length === 0 ? (
                <p className="mt-6 text-center text-sm text-slate-400">Tidak ada balita ditemukan</p>
              ) : (
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {filtered.map((b) => (
                    <button key={b.id_balita} onClick={() => handleSelectBalita(b)}
                      className="rounded-xl border border-slate-200 bg-slate-50/50 p-4 text-left transition-all hover:border-emerald-200 hover:bg-emerald-50/30 hover:shadow-sm active:scale-[0.98]">
                      <h4 className="font-bold text-slate-800">{b.nama_balita}</h4>
                      <p className="mt-1 text-xs text-slate-400">{b.nama_ortu} &bull; {umurLabel(b.tgl_lahir)}</p>
                      <span className={`mt-2 inline-block rounded-lg px-2 py-0.5 text-[10px] font-bold ${b.jenis_kelamin === "Laki-laki" ? "bg-sky-100 text-sky-700" : "bg-rose-100 text-rose-700"}`}>{b.jenis_kelamin}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      {selectedBalita && (
        <div className="animate-modal-in fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm p-4" onClick={() => setSelectedBalita(null)}>
          <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => { setSelectedBalita(null); setForm(emptyForm); }} className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 text-xl leading-none">&times;</button>

            <h3 className="text-base font-black text-slate-900 mb-1">Form Pemeriksaan</h3>
            <p className="text-sm text-slate-500 mb-5">
              {selectedBalita.nama_balita} &mdash; {selectedBalita.nama_ortu} &bull; {umurLabel(selectedBalita.tgl_lahir)}
            </p>

            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Tanggal Periksa</label>
                <input type="date" value={form.tgl_periksa} onChange={(e) => setForm({ ...form, tgl_periksa: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 [color-scheme:light]" required />
              </div>
              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Berat Badan (kg)</label>
                <input type="number" step="0.1" value={form.berat_badan} onChange={(e) => setForm({ ...form, berat_badan: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" placeholder="0.0" required />
              </div>
              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Tinggi Badan (cm)</label>
                <input type="number" step="0.1" value={form.tinggi_badan} onChange={(e) => setForm({ ...form, tinggi_badan: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" placeholder="0.0" required />
              </div>
              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Lingkar Lengan (cm)</label>
                <input type="number" step="0.1" value={form.lingkar_lengan} onChange={(e) => setForm({ ...form, lingkar_lengan: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" placeholder="0.0" />
              </div>
              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Lingkar Perut (cm)</label>
                <input type="number" step="0.1" value={form.lingkar_perut} onChange={(e) => setForm({ ...form, lingkar_perut: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none" placeholder="0.0" />
              </div>
              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Tekanan Darah</label>
                <input type="text" value={form.tekanan_darah} onChange={(e) => setForm({ ...form, tekanan_darah: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10" placeholder="Cth: 100/70" />
              </div>
              <div className="col-span-2 space-y-1.5">
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Catatan</label>
                <textarea value={form.catatan} onChange={(e) => setForm({ ...form, catatan: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10" rows={3} placeholder="Catatan pemeriksaan (opsional)"></textarea>
              </div>
              <div className="col-span-2 flex gap-3 pt-1">
                <button type="submit"
                  className="flex-1 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-white shadow-md shadow-emerald-600/10 transition-all hover:bg-emerald-600 active:scale-[0.98]">
                  Simpan Pemeriksaan
                </button>
                <button type="button" onClick={() => { setSelectedBalita(null); setForm(emptyForm); }}
                  className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-500 transition-all hover:bg-slate-50 active:scale-[0.98]">
                  Batal
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}