import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import { apiGetJadwal, apiSaveJadwal, apiDeleteJadwal, getUser } from "../services/api";
import type { Jadwal } from "../types";
import { useAlert } from "../contexts/useAlert";

const role = getUser()?.role;
const isOrtu = role !== "kader" && role !== "admin";

const emptyForm = { nama_posyandu: "", lingkungan: "", tgl_pelaksanaan: "", jenis_kegiatan: "" };

export default function JadwalPosyandu() {
  const [activeMenu, setActiveMenu] = useState("Jadwal Posyandu");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [jadwalList, setJadwalList] = useState<Jadwal[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const { showConfirm } = useAlert();

  const handleMenuChange = (name: string, hash: string) => {
    setActiveMenu(name);
    window.location.hash = hash;
    setMobileSidebarOpen(false);
  };

  const fetchData = () => {
    apiGetJadwal().then(setJadwalList).catch(() => {});
  };

  useEffect(fetchData, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await apiSaveJadwal(form);
    setModalOpen(false);
    setForm(emptyForm);
    fetchData();
  };

  const handleDelete = async (id: number | undefined) => {
    if (!id) return;
    const ok = await showConfirm("Konfirmasi", "Hapus jadwal ini?");
    if (!ok) return;
    await apiDeleteJadwal(id);
    fetchData();
  };

  const hariIndo = (tgl: string) => new Date(tgl).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800">
      <Sidebar activeMenu={activeMenu} onMenuChange={handleMenuChange} isMobileOpen={mobileSidebarOpen} onMobileClose={() => setMobileSidebarOpen(false)} />

      <main className="flex-1 lg:pl-64">
        <header className="flex flex-wrap items-center gap-3 border-b border-slate-200/60 bg-white/50 px-4 py-4 sm:px-8 sm:py-5">
          <button onClick={() => setMobileSidebarOpen(true)} className="flex items-center justify-center rounded-lg border border-slate-200/60 bg-white p-2 text-slate-600 lg:hidden">
            <span className="material-symbols-outlined text-xl">menu</span>
          </button>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">Jadwal & Notifikasi Posyandu</h2>
            <p className="text-sm text-slate-500 mt-0.5">Kelurahan Windusengkahan</p>
          </div>
        </header>

        <div className="p-8" data-aos="fade-up">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-l font-bold text-slate-800 flex items-center gap-3">
              <span className="material-symbols-outlined text-l text-emerald-500">calendar_month</span>
              Manajemen Jadwal Posyandu
            </h3>
            {!isOrtu && (
              <button onClick={() => setModalOpen(true)} className="rounded-lg bg-emerald-500 px-5 py-3 text-sm font-bold text-white transition-all hover:bg-emerald-600 active:scale-[0.98]">
                Tambah Jadwal Baru
              </button>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4" data-aos="fade-up" data-aos-delay="50">
            {jadwalList.map((j) => (
              <div key={j.id_jadwal} className="rounded-xl border border-slate-200/60 bg-white/70 p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
                {!isOrtu && (
                  <div className="relative">
                    <button onClick={() => handleDelete(j.id_jadwal)} className="absolute right-0 top-0 text-slate-400 hover:text-rose-500 transition-colors">
                      <span className="material-symbols-outlined text-lg">delete</span>
                    </button>
                  </div>
                )}
                <div className="flex flex-col items-center text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50 text-emerald-500 mx-auto">
                    <span className="material-symbols-outlined text-2xl">calendar_month</span>
                  </div>
                  <h4 className="mt-3 mb-1 font-bold text-slate-800">{j.nama_posyandu}</h4>
                  <p className="text-xs text-slate-400">{j.lingkungan}</p>
                  {j.jenis_kegiatan && (
                    <span className="mt-4 inline-flex items-center rounded-full bg-emerald-50 px-3 py-2 gap-1 text-[11px] font-semibold text-emerald-600">
                      <span className="material-symbols-outlined text-[14px]">flag</span>
                      {j.jenis_kegiatan}
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-center gap-2 rounded-lg bg-slate-50/80 px-3 py-2 text-sm">
                  <span className="material-symbols-outlined text-base text-slate-400">calendar_today</span>
                  <span className="font-semibold text-slate-700 text-xs">{hariIndo(j.tgl_pelaksanaan)}</span>
                </div>
              </div>
            ))}
            {jadwalList.length === 0 && (
              <div className="col-span-full text-center py-8 text-sm text-slate-400">Belum ada jadwal tersedia</div>
            )}
          </div>
        </div>
      </main>

      {modalOpen && (
        <div className="animate-modal-in fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm p-4" onClick={() => { setModalOpen(false); setForm(emptyForm); }}>
          <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => { setModalOpen(false); setForm(emptyForm); }} className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 text-xl leading-none">&times;</button>
            <h3 className="text-base font-black text-slate-900 mb-5 flex items-center gap-2">
              <span className="h-4 w-1 rounded-full bg-emerald-500" />
              Tambah Jadwal Baru
            </h3>
            <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Nama Posyandu</label>
                <div className="relative">
                  <select value={form.nama_posyandu} onChange={(e) => setForm({ ...form, nama_posyandu: e.target.value })}
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 pr-10 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10" required>
                    <option value="">Pilih</option>
                    <option>Posyandu Mawar</option>
                    <option>Posyandu Anggrek</option>
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
                  </span>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Lingkungan</label>
                <div className="relative">
                  <select value={form.lingkungan} onChange={(e) => setForm({ ...form, lingkungan: e.target.value })}
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 pr-10 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10" required>
                    <option value="">Pilih</option>
                    <option>Lingkungan Subur</option>
                    <option>Lingkungan Mukti</option>
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400">
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
                  </span>
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Tanggal</label>
                <input type="date" value={form.tgl_pelaksanaan} onChange={(e) => setForm({ ...form, tgl_pelaksanaan: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 [color-scheme:light]" required />
              </div>
              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Jenis Kegiatan</label>
                <input type="text" value={form.jenis_kegiatan} onChange={(e) => setForm({ ...form, jenis_kegiatan: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10" placeholder="Posyandu / Imunisasi" />
              </div>
              <div className="col-span-2 flex gap-3 pt-1">
                <button type="submit" className="flex-1 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-white shadow-md shadow-emerald-600/10 transition-all hover:bg-emerald-600 active:scale-[0.98]">Simpan</button>
                <button type="button" onClick={() => { setModalOpen(false); setForm(emptyForm); }}
                  className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-500 transition-all hover:bg-slate-50 active:scale-[0.98]">Batal</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
