import { useState, useEffect, useRef } from "react";
import Sidebar from "../components/Sidebar";
import {
  apiGetPaketKuis,
  apiSavePaketKuis,
  apiGetSoalKuis,
  apiGetHasilKuis,
  getUser,
} from "../services/api";
import type { PaketKuis, SoalKuis, HasilKuis } from "../types";
import { useAlert } from "../contexts/useAlert";

const role = getUser()?.role;
const isOrtu = role !== "kader" && role !== "admin";

const API_BASE = "/api";

type View = "paket" | "soal" | "hasil";

const emptyPaketForm = { judul: "", deskripsi: "" };
const emptySoalForm = {
  pertanyaan: "",
  tipe_soal: "pg",
  opsi_a: "",
  opsi_b: "",
  opsi_c: "",
  opsi_d: "",
  jawaban_benar: "a",
  kunci_essay: "",
};

export default function KelolaKuis() {
  const [activeMenu] = useState("Kelola Kuis");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [view, setView] = useState<View>("paket");
  const [activePaket, setActivePaket] = useState<PaketKuis | null>(null);

  const [paketList, setPaketList] = useState<PaketKuis[]>([]);
  const [soalList, setSoalList] = useState<SoalKuis[]>([]);
  const [hasilList, setHasilList] = useState<HasilKuis[]>([]);

  const [paketForm, setPaketForm] = useState(emptyPaketForm);
  const [paketEditId, setPaketEditId] = useState<number | null>(null);
  const [paketFormLoading, setPaketFormLoading] = useState(false);

  const [soalForm, setSoalForm] = useState(emptySoalForm);
  const [soalEditId, setSoalEditId] = useState<number | null>(null);
  const [soalFormLoading, setSoalFormLoading] = useState(false);

  const [gambarFile, setGambarFile] = useState<File | null>(null);
  const [gambarPreview, setGambarPreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { showAlert, showConfirm } = useAlert();

  const handleMenuChange = (_name: string, hash: string) => {
    window.location.hash = hash;
    setMobileSidebarOpen(false);
  };

  // ─── Data fetching ───

  const fetchPaket = () => {
    apiGetPaketKuis()
      .then(setPaketList)
      .catch(() => {});
  };
  useEffect(fetchPaket, []);

  useEffect(() => {
    if (view === "soal" && activePaket?.id_paket) {
      apiGetSoalKuis(String(activePaket.id_paket))
        .then(setSoalList)
        .catch(() => {});
    }
  }, [view, activePaket]);

  const fetchHasil = (paketId?: number) => {
    apiGetHasilKuis(paketId ? String(paketId) : undefined)
      .then(setHasilList)
      .catch(() => {});
  };

  // ─── Navigation ───

  const goToPaket = () => {
    setView("paket");
    setActivePaket(null);
  };

  const goToSoal = (p: PaketKuis) => {
    setActivePaket(p);
    setView("soal");
    resetSoalForm();
  };

  const goToHasil = (p: PaketKuis | null) => {
    setActivePaket(p);
    setView("hasil");
    fetchHasil(p?.id_paket);
  };

  // ─── PAKET CRUD ───

  const handlePaketSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!paketForm.judul.trim()) return;
    setPaketFormLoading(true);
    try {
      const action = paketEditId ? "update" : "create";
      const payload: Record<string, unknown> = {
        action,
        judul: paketForm.judul,
        deskripsi: paketForm.deskripsi,
      };
      if (paketEditId) payload.id_paket = paketEditId;
      const res = await apiSavePaketKuis(payload);
      await showAlert("Berhasil", res.message);
      resetPaketForm();
      fetchPaket();
    } catch {
      await showAlert("Gagal", "Gagal menyimpan paket.");
    } finally {
      setPaketFormLoading(false);
    }
  };

  const editPaket = (p: PaketKuis) => {
    setPaketForm({ judul: p.judul, deskripsi: p.deskripsi || "" });
    setPaketEditId(p.id_paket ?? null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetPaketForm = () => {
    setPaketForm(emptyPaketForm);
    setPaketEditId(null);
  };

  const deletePaket = async (id: number | undefined) => {
    if (!id) return;
    const okPaket = await showConfirm(
      "Konfirmasi",
      "Yakin ingin menghapus paket kuis ini beserta SELURUH soal di dalamnya? Tindakan ini tidak bisa dibatalkan!",
    );
    if (!okPaket) return;
    try {
      const res = await apiSavePaketKuis({ action: "delete", id_paket: id });
      await showAlert("Berhasil", res.message);
      fetchPaket();
    } catch {
      await showAlert("Gagal", "Gagal menghapus paket.");
    }
  };

  // ─── SOAL CRUD ───

  const handleSoalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePaket?.id_paket || !soalForm.pertanyaan.trim()) return;
    setSoalFormLoading(true);
    try {
      const action = soalEditId ? "update" : "create";

      if (gambarFile) {
        const fd = new FormData();
        fd.append("type", "soal");
        fd.append("action", action);
        fd.append("id_paket", String(activePaket.id_paket));
        fd.append("tipe_soal", soalForm.tipe_soal);
        fd.append("pertanyaan", soalForm.pertanyaan);
        fd.append("gambar", gambarFile);
        if (soalEditId) {
          fd.append("id_soal", String(soalEditId));
          fd.append("gambar_lama", soalEditId ? "" : "");
        }
        if (soalForm.tipe_soal === "pg") {
          fd.append("opsi_a", soalForm.opsi_a);
          fd.append("opsi_b", soalForm.opsi_b);
          fd.append("opsi_c", soalForm.opsi_c);
          fd.append("opsi_d", soalForm.opsi_d);
          fd.append("jawaban_benar", soalForm.jawaban_benar);
        } else {
          fd.append("jawaban_benar", soalForm.kunci_essay);
        }
        await fetch(`${API_BASE}/kuis/soal`, { method: "POST", body: fd });
      } else {
        const payload: Record<string, unknown> = {
          action,
          id_paket: activePaket.id_paket,
          tipe_soal: soalForm.tipe_soal,
          pertanyaan: soalForm.pertanyaan,
        };
        if (soalEditId) payload.id_soal = soalEditId;
        if (soalForm.tipe_soal === "pg") {
          payload.opsi_a = soalForm.opsi_a;
          payload.opsi_b = soalForm.opsi_b;
          payload.opsi_c = soalForm.opsi_c;
          payload.opsi_d = soalForm.opsi_d;
          payload.jawaban_benar = soalForm.jawaban_benar;
        } else {
          payload.jawaban_benar = soalForm.kunci_essay;
        }
        await fetch(`${API_BASE}/kuis/soal`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      resetSoalForm();
      if (activePaket?.id_paket) {
        apiGetSoalKuis(String(activePaket.id_paket))
          .then(setSoalList)
          .catch(() => {});
      }
    } catch {
      await showAlert("Gagal", "Gagal menyimpan soal.");
    } finally {
      setSoalFormLoading(false);
    }
  };

  const editSoal = (s: SoalKuis) => {
    setSoalForm({
      pertanyaan: s.pertanyaan,
      tipe_soal: s.tipe_soal,
      opsi_a: s.opsi_a || "",
      opsi_b: s.opsi_b || "",
      opsi_c: s.opsi_c || "",
      opsi_d: s.opsi_d || "",
      jawaban_benar: s.tipe_soal === "pg" ? s.jawaban_benar : "a",
      kunci_essay: s.tipe_soal === "essay" ? s.jawaban_benar : "",
    });
    setSoalEditId(s.id_soal ?? null);
    if (s.gambar) setGambarPreview(s.gambar);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetSoalForm = () => {
    setSoalForm(emptySoalForm);
    setSoalEditId(null);
    setGambarFile(null);
    setGambarPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const deleteSoal = async (id: number | undefined) => {
    if (!id) return;
    const okSoal = await showConfirm("Konfirmasi", "Yakin ingin menghapus soal ini?");
    if (!okSoal) return;
    try {
      const res = await fetch(`${API_BASE}/kuis/soal`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete", id_soal: id }),
      });
      const data = await res.json();
      await showAlert("Berhasil", data.message || "Soal berhasil dihapus!");
      if (activePaket?.id_paket) {
        apiGetSoalKuis(String(activePaket.id_paket))
          .then(setSoalList)
          .catch(() => {});
      }
    } catch {
      await showAlert("Gagal", "Gagal menghapus soal.");
    }
  };

  const handleGambarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setGambarFile(null);
      setGambarPreview(null);
      return;
    }
    setGambarFile(file);
    const reader = new FileReader();
    reader.onload = () => setGambarPreview(reader.result as string);
    reader.readAsDataURL(file);
  };

  const removeGambar = () => {
    setGambarFile(null);
    setGambarPreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // ─── Render helpers ───

  const tipeBadge = (tipe: string) =>
    tipe === "pg" ? (
      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-600">
        PG
      </span>
    ) : (
      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-600">
        Essay
      </span>
    );

  const skorBadge = (skor: number) =>
    skor >= 70 ? (
      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-600">
        {skor}
      </span>
    ) : (
      <span className="rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-500">
        {skor}
      </span>
    );

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800">
      <Sidebar
        activeMenu={activeMenu}
        onMenuChange={handleMenuChange}
        isMobileOpen={mobileSidebarOpen}
        onMobileClose={() => setMobileSidebarOpen(false)}
      />

      <main className="flex-1 lg:pl-64">
        <header className="flex flex-wrap items-center gap-3 border-b border-slate-200/60 bg-white/50 px-4 py-4 sm:px-8 sm:py-5">
          <button
            onClick={() => setMobileSidebarOpen(true)}
            className="flex items-center justify-center rounded-lg border border-slate-200/60 bg-white p-2 text-slate-600 lg:hidden"
          >
            <span className="material-symbols-outlined text-xl">menu</span>
          </button>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Kelola Kuis Edukatif
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Buat dan kelola modul paket kuis beserta soal-soalnya
            </p>
          </div>
        </header>

        <div className="p-8" data-aos="fade-up">
          {/* Breadcrumbs */}
          {view !== "paket" && (
            <div className="mb-4 text-sm text-slate-500">
              <span
                className="cursor-pointer text-emerald-600 hover:text-emerald-700 font-semibold"
                onClick={goToPaket}
              >
                Modul Kuis Utama
              </span>
              {activePaket && (
                <>
                  <span className="mx-1.5 text-slate-300">›</span>
                  <span className="text-slate-700 font-semibold">
                    {activePaket.judul}
                  </span>
                </>
              )}
              {view === "hasil" && (
                <>
                  <span className="mx-1.5 text-slate-300">›</span>
                  <span className="text-emerald-600 font-semibold">
                    Hasil Kuis
                  </span>
                </>
              )}
            </div>
          )}

          {/* ═══════════ VIEW PAKET ═══════════ */}
          {view === "paket" && (
            <div className="space-y-6">
              {!isOrtu && (
                <div className="rounded-xl border border-slate-200/60 bg-white/70 p-5 shadow-sm">
                  <h3 className="text-sm font-black text-slate-900 mb-4 flex items-center gap-2">
                    <span className="h-3.5 w-1 rounded-full bg-emerald-500" />
                    {paketEditId ? "Edit Paket Kuis" : "Buat Paket Kuis Baru"}
                  </h3>
                  <form onSubmit={handlePaketSubmit} className="space-y-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-1.5">
                          Judul Paket Kuis
                        </label>
                        <input
                          type="text"
                          value={paketForm.judul}
                          onChange={(e) =>
                            setPaketForm({ ...paketForm, judul: e.target.value })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                          placeholder="Contoh: Kuis Gizi Balita"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-1.5">
                          Deskripsi Singkat
                        </label>
                        <input
                          type="text"
                          value={paketForm.deskripsi}
                          onChange={(e) =>
                            setPaketForm({
                              ...paketForm,
                              deskripsi: e.target.value,
                            })
                          }
                          className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                          placeholder="Jelaskan secara singkat tujuan paket kuis ini..."
                        />
                      </div>
                    </div>
                    <div className="flex gap-3">
                      <button
                        type="submit"
                        disabled={paketFormLoading}
                        className="rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-white shadow-md shadow-emerald-600/10 transition-all hover:bg-emerald-600 active:scale-[0.98] disabled:opacity-50"
                      >
                        {paketFormLoading
                          ? "Menyimpan..."
                          : paketEditId
                            ? "Simpan Perubahan"
                            : "Simpan Paket"}
                      </button>
                      {paketEditId && (
                        <button
                          type="button"
                          onClick={resetPaketForm}
                          className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-500 transition-all hover:bg-slate-50 active:scale-[0.98]"
                        >
                          Batal Edit
                        </button>
                      )}
                    </div>
                  </form>
                </div>
              )}

              {/* Daftar Paket */}
              <div className="rounded-xl border border-slate-200/60 bg-white/70 p-5 shadow-sm">
                <h3 className="text-sm font-black text-slate-900 mb-4 flex items-center gap-2">
                  <span className="h-3.5 w-1 rounded-full bg-emerald-500" />
                  Daftar Paket Kuis
                </h3>
                <div className="space-y-3">
                  {paketList.map((p) => (
                    <div
                      key={p.id_paket}
                      className="group flex flex-col gap-4 rounded-xl border border-emerald-100/60 bg-white/80 px-5 py-4 transition-all hover:border-emerald-300/60 hover:shadow-sm sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex-1">
                        <h4 className="font-bold text-slate-800">{p.judul}</h4>
                        <p className="mt-0.5 text-xs text-slate-400 max-w-md">
                          {p.deskripsi || "Tidak ada deskripsi."}
                        </p>
                        <span className="mt-2 inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-600">
                          {p.total_soal ?? 0} Pertanyaan
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          onClick={() => goToSoal(p)}
                          className="rounded-lg bg-emerald-500 px-4 py-2 text-[11px] font-bold text-white shadow-sm transition-all hover:bg-emerald-600 active:scale-[0.98]"
                        >
                          <span className="flex items-center gap-1.5">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="3"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                            </svg>
                            Soal
                          </span>
                        </button>
                        <button
                          onClick={() => goToHasil(p)}
                          className="rounded-lg border border-emerald-200 bg-emerald-50/50 px-4 py-2 text-[11px] font-bold text-emerald-600 transition-all hover:bg-emerald-100 active:scale-[0.98]"
                        >
                          <span className="flex items-center gap-1.5">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="14"
                              height="14"
                              viewBox="0 0 24 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="3"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            >
                              <path d="M21.21 15.89A10 10 0 1 1 8 2.83"></path>
                              <path d="M22 12A10 10 0 0 0 12 2v10z"></path>
                            </svg>
                            Hasil
                          </span>
                        </button>
                        {!isOrtu && (
                          <div className="flex gap-1 pl-2 border-l border-slate-200">
                            <button
                              onClick={() => editPaket(p)}
                              title="Edit Paket"
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-all hover:bg-blue-50 hover:text-blue-500"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                              </svg>
                            </button>
                            <button
                              onClick={() => deletePaket(p.id_paket)}
                              title="Hapus Paket"
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 transition-all hover:bg-rose-50 hover:text-rose-500"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="16"
                                height="16"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <polyline points="3 6 5 6 21 6"></polyline>
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                              </svg>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  {paketList.length === 0 && (
                    <p className="text-center py-6 text-sm text-slate-400">
                      Belum ada paket kuis. Silakan buat satu.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ═══════════ VIEW SOAL ═══════════ */}
          {view === "soal" && (
            <div className="space-y-6">
              {!isOrtu && (
                <div className="rounded-xl border border-slate-200/60 bg-white/70 p-5 shadow-sm">
                  <h3 className="text-sm font-black text-slate-900 mb-4 flex items-center gap-2">
                    <span className="h-3.5 w-1 rounded-full bg-emerald-500" />
                    {soalEditId ? "Edit Soal" : "Tambah Soal Baru"}
                  </h3>
                  <form onSubmit={handleSoalSubmit} className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-1.5">
                        Pertanyaan Soal
                      </label>
                      <textarea
                        value={soalForm.pertanyaan}
                        onChange={(e) =>
                          setSoalForm({ ...soalForm, pertanyaan: e.target.value })
                        }
                        className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                        rows={3}
                        placeholder="Tuliskan pertanyaan Anda di sini..."
                        required
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-1.5">
                          Tipe Soal
                        </label>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setSoalForm({ ...soalForm, tipe_soal: "pg" })
                            }
                            className={`flex-1 rounded-xl border py-3 text-sm font-bold transition-all active:scale-[0.98] ${soalForm.tipe_soal === "pg" ? "border-emerald-400 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"}`}
                          >
                            Pilihan Ganda (PG)
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setSoalForm({ ...soalForm, tipe_soal: "essay" })
                            }
                            className={`flex-1 rounded-xl border py-3 text-sm font-bold transition-all active:scale-[0.98] ${soalForm.tipe_soal === "essay" ? "border-emerald-400 bg-emerald-50 text-emerald-700" : "border-slate-200 bg-white text-slate-500 hover:border-slate-300"}`}
                          >
                            Essay / Isian
                          </button>
                        </div>
                      </div>
                      <div>
                        <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400 mb-1.5">
                          Gambar Pendukung
                        </label>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="rounded-xl border border-emerald-200 bg-emerald-50/50 px-4 py-3 text-xs font-bold text-emerald-600 transition-all hover:bg-emerald-100 active:scale-[0.98]"
                          >
                            Upload Foto
                          </button>
                          <span className="text-xs text-slate-400 truncate max-w-[120px] sm:max-w-[180px]">
                            {gambarFile
                              ? gambarFile.name
                              : gambarPreview
                                ? "Gambar tersimpan"
                                : "Belum ada file"}
                          </span>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleGambarChange}
                            className="hidden"
                          />
                        </div>
                        {gambarPreview && (
                          <div className="relative mt-3 w-fit">
                            <button
                              type="button"
                              onClick={removeGambar}
                              className="absolute -right-2 -top-2 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-white shadow-md"
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="12"
                                height="12"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="3"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                              </svg>
                            </button>
                            <img
                              src={gambarPreview}
                              alt="Preview"
                              className="max-h-[100px] rounded-lg border border-slate-200 shadow-sm"
                            />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* PG Options */}
                    {soalForm.tipe_soal === "pg" && (
                      <div className="rounded-xl border border-slate-200/60 bg-slate-50/30 p-5">
                        <h4 className="mb-4 text-[11px] font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                          <span className="h-3 w-0.5 rounded-full bg-emerald-500" />
                          Konfigurasi Pilihan Ganda
                        </h4>
                        <div className="grid gap-3 sm:grid-cols-2">
                          {["opsi_a", "opsi_b", "opsi_c", "opsi_d"].map(
                            (opt, idx) => (
                              <div key={opt}>
                                <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                                  Pilihan {String.fromCharCode(65 + idx)}
                                </label>
                                <input
                                  type="text"
                                  value={
                                    (soalForm as Record<string, string>)[opt]
                                  }
                                  onChange={(e) =>
                                    setSoalForm({
                                      ...soalForm,
                                      [opt]: e.target.value,
                                    })
                                  }
                                  className="w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-2.5 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10"
                                  placeholder={`Masukkan jawaban ${String.fromCharCode(65 + idx)}...`}
                                />
                              </div>
                            ),
                          )}
                        </div>
                        <div className="mt-4 max-w-xs">
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                            Kunci Jawaban Benar
                          </label>
                          <select
                            value={soalForm.jawaban_benar}
                            onChange={(e) =>
                              setSoalForm({
                                ...soalForm,
                                jawaban_benar: e.target.value,
                              })
                            }
                            className="w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-2.5 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10"
                          >
                            <option value="a">Pilihan A</option>
                            <option value="b">Pilihan B</option>
                            <option value="c">Pilihan C</option>
                            <option value="d">Pilihan D</option>
                          </select>
                        </div>
                      </div>
                    )}

                    {/* Essay Options */}
                    {soalForm.tipe_soal === "essay" && (
                      <div className="rounded-xl border border-slate-200/60 bg-slate-50/30 p-5">
                        <h4 className="mb-4 text-[11px] font-extrabold uppercase tracking-widest text-slate-400 flex items-center gap-2">
                          <span className="h-3 w-0.5 rounded-full bg-emerald-500" />
                          Konfigurasi Kunci Essay
                        </h4>
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                            Kata Kunci Benar (Gunakan koma sebagai pemisah)
                          </label>
                          <input
                            type="text"
                            value={soalForm.kunci_essay}
                            onChange={(e) =>
                              setSoalForm({
                                ...soalForm,
                                kunci_essay: e.target.value,
                              })
                            }
                            className="w-full rounded-xl border border-slate-200 bg-white/80 px-4 py-2.5 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10"
                            placeholder="Contoh: protein, gizi, sehat"
                          />
                        </div>
                      </div>
                    )}

                    <div className="flex gap-3">
                      <button
                        type="submit"
                        disabled={soalFormLoading}
                        className="rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-white shadow-md shadow-emerald-600/10 transition-all hover:bg-emerald-600 active:scale-[0.98] disabled:opacity-50"
                      >
                        {soalFormLoading
                          ? "Menyimpan..."
                          : soalEditId
                            ? "Simpan Perubahan"
                            : "Simpan Soal"}
                      </button>
                      {soalEditId && (
                        <button
                          type="button"
                          onClick={resetSoalForm}
                          className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-500 transition-all hover:bg-slate-50 active:scale-[0.98]"
                        >
                          Batal Edit
                        </button>
                      )}
                    </div>
                  </form>
                </div>
              )}

              {/* Tabel Soal */}
              <div className="rounded-xl border border-slate-200/60 bg-white/70 p-5 shadow-sm overflow-x-auto">
                <h3 className="text-sm font-black text-slate-900 mb-4 flex items-center gap-2">
                  <span className="h-3.5 w-1 rounded-full bg-emerald-500" />
                  Daftar Soal dalam Paket Ini
                </h3>
                <table className="w-full text-sm border-collapse">
                  <thead>
                    {/* Menambahkan latar belakang abu-abu sangat tipis pada header untuk kontras */}
                    <tr className="border-b border-slate-200/60 bg-slate-50/50 text-xs font-bold uppercase tracking-widest text-slate-500">
                      <th className="py-3.5 pr-4 text-center w-16">No</th>
                      <th className="py-3.5 px-4 text-left w-28">Tipe</th>
                      <th className="py-3.5 px-4 text-left">Pertanyaan</th>
                      <th className="py-3.5 px-4 text-center w-40">
                        Kunci Jawaban
                      </th>
                      <th className="py-3.5 px-4 text-center w-44">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {soalList.map((s, idx) => (
                      <tr
                        key={s.id_soal}
                        className="border-b border-slate-100/80 hover:bg-emerald-50/20 transition-colors align-middle"
                      >
                        {/* Kolom Nomor */}
                        <td className="py-3.5 pr-4 text-center text-slate-500 font-mono text-xs whitespace-nowrap">
                          {idx + 1}
                        </td>

                        {/* Kolom Tipe Soal */}
                        <td className="py-3.5 px-4 text-left whitespace-nowrap">
                          {tipeBadge(s.tipe_soal)}
                        </td>

                        {/* Kolom Pertanyaan (Memakai CSS Truncate murni agar jauh lebih aman & rapi) */}
                        <td className="py-3.5 px-4 text-left text-slate-700 font-medium max-w-sm truncate">
                          {s.pertanyaan}
                        </td>

                        {/* Kolom Kunci Jawaban */}
                        <td className="py-3.5 px-4 text-center text-slate-400 font-semibold whitespace-nowrap">
                          <span className="inline-block max-w-[160px] truncate">
                            {s.tipe_soal === "pg"
                              ? s.jawaban_benar?.toUpperCase()
                              : s.jawaban_benar || "-"}
                          </span>
                        </td>

                        {/* Kolom Aksi Utama */}
                        <td className="py-3.5 px-4 text-center whitespace-nowrap">
                          {!isOrtu && (
                            <div className="flex items-center justify-center gap-1.5">
                              <button
                                onClick={() => editSoal(s)}
                                title="Edit Soal"
                                className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-600 border border-blue-100 transition-all hover:bg-blue-600 hover:text-white active:scale-95"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => deleteSoal(s.id_soal)}
                                title="Hapus Soal"
                                className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 border border-rose-100 transition-all hover:bg-rose-600 hover:text-white active:scale-95"
                              >
                                Hapus
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}

                    {/* State Kondisi Jika Soal Masih Kosong */}
                    {soalList.length === 0 && (
                      <tr>
                        <td
                          colSpan={5}
                          className="py-12 text-center text-xs font-bold tracking-wide text-slate-400 uppercase bg-slate-50/10"
                        >
                          Belum ada soal dalam paket ini.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ═══════════ VIEW HASIL ═══════════ */}
          {view === "hasil" && (
            <div className="rounded-xl border border-slate-200/60 bg-white/70 p-5 shadow-sm overflow-x-auto">
              <h3 className="text-sm font-black text-slate-900 mb-4 flex items-center gap-2">
                <span className="h-3.5 w-1 rounded-full bg-emerald-500" />
                Hasil Pengerjaan: {activePaket?.judul || "Semua Hasil"}
              </h3>
              <table className="w-full border-separate border-spacing-y-1.5">
                <thead>
                  <tr className="text-[11px] font-bold uppercase tracking-widest text-slate-400">
                    <th className="px-4 py-3 text-left">Nama Pengguna</th>
                    <th className="px-4 py-3 text-left">Paket Kuis</th>
                    <th className="px-4 py-3 text-left">Skor</th>
                    <th className="px-4 py-3 text-left">Tanggal Pengerjaan</th>
                  </tr>
                </thead>
                <tbody>
                  {hasilList.map((h) => (
                    <tr
                      key={h.id_hasil}
                      className="transition-all hover:[&_td]:bg-white"
                    >
                      <td className="rounded-l-xl bg-slate-50/50 px-4 py-3.5 text-sm font-medium text-slate-700">
                        {h.username}
                      </td>
                      <td className="border border-slate-100 bg-slate-50/50 px-4 py-3.5 text-sm text-slate-600">
                        {h.paket_judul || activePaket?.judul}
                      </td>
                      <td className="border border-slate-100 bg-slate-50/50 px-4 py-3.5">
                        {skorBadge(h.skor)}
                      </td>
                      <td className="rounded-r-xl bg-slate-50/50 px-4 py-3.5 text-sm text-slate-500">
                        {h.tgl_kuis
                          ? new Date(h.tgl_kuis).toLocaleString("id-ID")
                          : "-"}
                      </td>
                    </tr>
                  ))}
                  {hasilList.length === 0 && (
                    <tr>
                      <td
                        colSpan={4}
                        className="text-center py-8 text-sm text-slate-400"
                      >
                        Belum ada yang mengerjakan kuis ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
