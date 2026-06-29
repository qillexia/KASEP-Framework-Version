import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import { apiGetPaketKuis, apiGetSoalKuis, apiSaveHasilKuis, getUser } from "../services/api";
import type { PaketKuis, SoalKuis } from "../types";
import { useAlert } from "../contexts/useAlert";

type PageView = "list" | "start" | "play" | "result";

export default function MulaiKuis() {
  const [activeMenu] = useState("Mulai Kuis");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [paketList, setPaketList] = useState<PaketKuis[]>([]);
  const [soalList, setSoalList] = useState<SoalKuis[]>([]);
  const [view, setView] = useState<PageView>("list");
  const [selectedPaket, setSelectedPaket] = useState<PaketKuis | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<(string | null)[]>([]);
  const [skor, setSkor] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const { showAlert, showConfirm } = useAlert();

  useEffect(() => {
    apiGetPaketKuis().then(setPaketList).catch(() => {});
  }, []);

  // Save result when view transitions to result
  useEffect(() => {
    if (view === "result" && selectedPaket?.id_paket) {
      const user = getUser();
      if (user?.id_user) {
        apiSaveHasilKuis({ id_user: user.id_user, id_paket: selectedPaket.id_paket, skor }).catch(() => {});
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view]);

  const handleMenuChange = (_name: string, hash: string) => {
    window.location.hash = hash;
    setMobileSidebarOpen(false);
  };

  const selectPaket = async (p: PaketKuis) => {
    if ((p.total_soal ?? 0) === 0) {
      await showAlert("Informasi", "Mohon maaf, paket kuis ini belum memiliki soal.");
      return;
    }
    setSelectedPaket(p);
    setView("start");
  };

  const startKuis = async () => {
    if (!selectedPaket?.id_paket) return;
    try {
      const data = await apiGetSoalKuis(String(selectedPaket.id_paket));
      setSoalList(data);
      setCurrentIndex(0);
      setUserAnswers(new Array(data.length).fill(null));
      setView("play");
    } catch {
      await showAlert("Gagal", "Gagal memuat soal. Silakan coba lagi.");
    }
  };

  const selectOpsi = (val: string) => {
    setUserAnswers((prev) => {
      const next = [...prev];
      next[currentIndex] = val;
      return next;
    });
  };

  const handleEssayChange = (val: string) => {
    setUserAnswers((prev) => {
      const next = [...prev];
      next[currentIndex] = val || null;
      return next;
    });
  };

  const nextSoal = async () => {
    if (!userAnswers[currentIndex]) {
      await showAlert("Peringatan", "Silakan isi jawaban terlebih dahulu!");
      return;
    }

    if (currentIndex < soalList.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      const answered = userAnswers.filter((a) => a !== null).length;
      const total = soalList.length;
      const ok = await showConfirm("Konfirmasi", `Anda baru menjawab ${answered} dari ${total} soal. Kirim tetap?`);
      if (!ok) return;
      finishKuis();
    }
  };

  const finishKuis = () => {
    let correctCount = 0;

    for (let i = 0; i < soalList.length; i++) {
      const soal = soalList[i];
      const userAns = (userAnswers[i] || "").toLowerCase();

      if (soal.tipe_soal === "pg") {
        if (userAns === soal.jawaban_benar.toLowerCase()) {
          correctCount++;
        }
      } else {
        const keywords = soal.jawaban_benar.toLowerCase().split(",").map((k) => k.trim());
        if (keywords.some((k) => k && userAns.includes(k))) {
          correctCount++;
        }
      }
    }

    const score = Math.round((correctCount / soalList.length) * 100);
    setSkor(score);
    setCorrectCount(correctCount);
    setView("result");
  };

  const backToList = () => {
    setView("list");
    setSelectedPaket(null);
    setSoalList([]);
    setUserAnswers([]);
    setCurrentIndex(0);
    setSkor(0);
    setCorrectCount(0);
  };

  const soal = soalList[currentIndex];
  const progress = soalList.length > 0 ? ((currentIndex) / soalList.length) * 100 : 0;
  const isLast = currentIndex === soalList.length - 1;

  const scoreMessage =
    skor >= 80
      ? { text: "Luar Biasa! Pemahaman Anda sangat baik.", color: "text-emerald-600" }
      : skor >= 60
        ? { text: "Cukup Bagus! Mari tingkatkan lagi pengetahuan tentang kesehatan balita.", color: "text-yellow-600" }
        : { text: "Tetap Semangat! Jangan ragu untuk berkonsultasi dengan Kader Posyandu.", color: "text-rose-600" };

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
              {view === "list" && "Mulai Kuis"}
              {view === "start" && selectedPaket?.judul}
              {view === "play" && selectedPaket?.judul}
              {view === "result" && "Hasil Kuis"}
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              {view === "list" && "Pilih paket kuis untuk memulai"}
              {view === "start" && "Siap untuk bermain?"}
              {view === "play" && `Soal ${currentIndex + 1} dari ${soalList.length}`}
              {view === "result" && selectedPaket?.judul}
            </p>
          </div>
        </header>

        <div className="p-8" data-aos="fade-up">
          {/* ─── LIST PAKET ─── */}
          {view === "list" && (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {paketList.length === 0 && (
                <p className="col-span-full text-center text-sm text-slate-400 py-12">Belum ada paket kuis tersedia.</p>
              )}
              {paketList.map((p) => (
                <div
                  key={p.id_paket}
                  onClick={() => selectPaket(p)}
                  className="cursor-pointer rounded-xl border border-slate-200/60 bg-white p-6 shadow-sm transition-all hover:shadow-md hover:border-emerald-300"
                >
                  <h3 className="font-bold text-slate-900 mb-1">{p.judul}</h3>
                  {p.deskripsi && <p className="text-xs text-slate-500 mb-4 line-clamp-2">{p.deskripsi}</p>}
                  <div className="flex items-center justify-between">
                    <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-600 border border-emerald-200/30">
                      {p.total_soal ?? 0} Soal
                    </span>
                    <span className="text-[11px] font-semibold text-slate-400">Modul Edukasi</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ─── START SCREEN ─── */}
          {view === "start" && (
            <div className="mx-auto max-w-lg text-center">
              <div className="rounded-xl border border-slate-200/60 bg-white p-10 shadow-sm">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-200/60 bg-emerald-50 text-emerald-500">
                  <span className="material-symbols-outlined text-3xl">quiz</span>
                </div>
                <h3 className="text-xl font-black text-slate-900 mb-2">Siap untuk Bermain?</h3>
                <p className="text-sm text-slate-500 mb-8 leading-relaxed max-w-sm mx-auto">
                  Uji pengetahuan Anda seputar kesehatan balita melalui paket kuis pilihan Kader Posyandu. Jawab setiap pertanyaan dengan teliti!
                </p>
                <div className="flex gap-3 justify-center">
                  <button
                    onClick={backToList}
                    className="rounded-lg border border-slate-200 bg-white px-5 py-2.5 text-sm font-bold text-slate-600 transition-all hover:bg-slate-50 active:scale-[0.98]"
                  >
                    Batal
                  </button>
                  <button
                    onClick={startKuis}
                    className="rounded-lg bg-emerald-500 px-8 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition-all hover:bg-emerald-600 active:scale-[0.98]"
                  >
                    Mulai Kuis Sekarang
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ─── PLAY ─── */}
          {view === "play" && soal && (
            <div className="mx-auto max-w-2xl">
              <div className="rounded-xl border border-slate-200/60 bg-white p-6 shadow-sm">
                {/* Progress bar */}
                <div className="mb-6 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                {/* Counter + badge */}
                <div className="flex items-center justify-between mb-5">
                  <span className="text-xs font-bold text-slate-500">
                    Soal {currentIndex + 1} / {soalList.length}
                  </span>
                  <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-[10px] font-bold uppercase text-slate-500">
                    {soal.tipe_soal === "pg" ? "Pilihan Ganda" : "Essay"}
                  </span>
                </div>

                {/* Gambar */}
                {soal.gambar && (
                  <div className="mb-4 text-center">
                    <img
                      src={`/api/uploads/kuis/${soal.gambar}`}
                      alt="Gambar Soal"
                      className="inline-block max-h-52 rounded-lg border border-slate-200"
                    />
                  </div>
                )}

                {/* Pertanyaan */}
                <p className="text-base font-bold text-slate-900 leading-relaxed mb-6">
                  {soal.pertanyaan}
                </p>

                {/* Pilihan */}
                {soal.tipe_soal === "pg" ? (
                  <div className="space-y-3">
                    {[
                      { label: "A", value: "a", text: soal.opsi_a },
                      { label: "B", value: "b", text: soal.opsi_b },
                      { label: "C", value: "c", text: soal.opsi_c },
                      { label: "D", value: "d", text: soal.opsi_d },
                    ].filter((opt) => opt.text && opt.text.trim() !== "").map((opt) => (
                      <button
                        key={opt.value}
                        onClick={() => selectOpsi(opt.value)}
                        className={`flex w-full items-center gap-4 rounded-xl border px-5 py-3.5 text-sm text-left font-medium transition-all ${
                          userAnswers[currentIndex] === opt.value
                            ? "border-emerald-400 bg-emerald-50 text-emerald-800 shadow-sm"
                            : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                            userAnswers[currentIndex] === opt.value
                              ? "bg-emerald-500 text-white"
                              : "bg-slate-100 text-slate-500"
                          }`}
                        >
                          {opt.label}
                        </span>
                        <span>{opt.text}</span>
                      </button>
                    ))}
                  </div>
                ) : (
                  <textarea
                    value={userAnswers[currentIndex] || ""}
                    onChange={(e) => handleEssayChange(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-5 py-4 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                    rows={4}
                    placeholder="Ketikkan jawaban Anda di sini..."
                  />
                )}

                {/* Navigasi */}
                <div className="mt-8 flex justify-end">
                  <button
                    onClick={nextSoal}
                    className={`rounded-lg px-6 py-3 text-sm font-bold text-white transition-all active:scale-[0.98] ${
                      isLast
                        ? "bg-emerald-500 hover:bg-emerald-600 shadow-md shadow-emerald-600/20"
                        : "bg-emerald-500 hover:bg-emerald-600"
                    }`}
                  >
                    {isLast ? "Selesaikan Kuis" : "Selanjutnya"}
                    {!isLast && <span className="ml-2">→</span>}
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* ─── RESULT ─── */}
          {view === "result" && (
            <div className="mx-auto max-w-lg text-center">
              <div className="rounded-xl border border-slate-200/60 bg-white p-10 shadow-sm">
                <h3 className="text-lg font-black text-slate-900 mb-1">Kuis Selesai!</h3>
                <p className="text-sm text-slate-500 mb-8">
                  Terima kasih telah berpartisipasi untuk kesehatan balita.
                </p>

                {/* Score circle */}
                  <div className="relative mx-auto mb-8 flex h-36 w-36 sm:h-40 sm:w-40 items-center justify-center">
                  <div className="absolute inset-0 rounded-full border-2 border-dashed border-emerald-200" />
                  <div className="relative flex h-28 w-28 sm:h-32 sm:w-32 flex-col items-center justify-center rounded-full border-4 border-emerald-500 bg-white shadow-lg shadow-emerald-200/50">
                    <span className="text-4xl font-black text-emerald-600">{skor}</span>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-500">
                      Skor
                    </span>
                  </div>
                </div>

                <p className={`text-base font-bold mb-1 ${scoreMessage.color}`}>
                  {scoreMessage.text}
                </p>
                <p className="text-sm text-slate-400 mb-8">
                  {correctCount} dari {soalList.length} soal benar
                </p>

                <div className="flex gap-3 justify-center">
                  <button
                    onClick={backToList}
                    className="rounded-lg border border-slate-200 bg-white px-6 py-2.5 text-sm font-bold text-slate-600 transition-all hover:bg-slate-50 active:scale-[0.98]"
                  >
                    Kembali ke Menu Utama
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
