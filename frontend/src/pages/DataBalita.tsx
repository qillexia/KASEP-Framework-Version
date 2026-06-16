import { useState, useEffect, useRef, useCallback } from "react";
import Sidebar from "../components/Sidebar";
import { apiGetBalita, apiSaveBalita } from "../services/api";
import type { Balita } from "../types";
import QRCode from "qrcode";
import { useAlert } from "../contexts/useAlert";

const emptyForm = {
  id_balita: "",
  nama_balita: "",
  tgl_lahir: "",
  jenis_kelamin: "",
  nama_ortu: "",
  alamat: "",
  lingkungan: "",
};
const lingkunganOpt = ["Lingkungan Subur", "Lingkungan Mukti"];

export default function DataBalita() {
  const [activeMenu, setActiveMenu] = useState("Data Balita");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [balitaList, setBalitaList] = useState<Balita[]>([]);
  const [form, setForm] = useState(emptyForm);
  const [editing, setEditing] = useState(false);
  const [qrTarget, setQrTarget] = useState<Balita | null>(null);
  const qrCanvas = useRef<HTMLCanvasElement>(null);
  const [msg, setMsg] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const { showConfirm } = useAlert();

  const handleMenuChange = (name: string, hash: string) => {
    setActiveMenu(name);
    window.location.hash = hash;
    setMobileSidebarOpen(false);
  };

  const fetchData = useCallback(() => {
    apiGetBalita()
      .then(setBalitaList)
      .catch(() => {});
  }, []);

  useEffect(fetchData, [fetchData]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    try {
      if (editing) {
        await apiSaveBalita({ action: "update", ...form });
        setMsg({ text: "Data berhasil diperbarui!", type: "success" });
      } else {
        await apiSaveBalita(form);
        setMsg({ text: "Data berhasil ditambahkan!", type: "success" });
      }
      setForm(emptyForm);
      setEditing(false);
      fetchData();
    } catch {
      setMsg({ text: "Gagal menyimpan data.", type: "error" });
    }
  };

  const handleEdit = (b: Balita) => {
    setForm({
      id_balita: String(b.id_balita ?? ""),
      nama_balita: b.nama_balita || "",
      tgl_lahir: b.tgl_lahir ? b.tgl_lahir.slice(0, 10) : "",
      jenis_kelamin: b.jenis_kelamin || "",
      nama_ortu: b.nama_ortu || "",
      alamat: b.alamat || "",
      lingkungan: b.lingkungan || "",
    });
    setEditing(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id_balita: number | undefined) => {
    if (!id_balita) return;
    const ok = await showConfirm("Konfirmasi", "Hapus data balita ini?");
    if (!ok) return;
    setMsg(null);
    try {
      await apiSaveBalita({ action: "delete", id_balita });
      setMsg({ text: "Data berhasil dihapus!", type: "success" });
      fetchData();
    } catch {
      setMsg({ text: "Gagal menghapus data.", type: "error" });
    }
  };

  const openQR = async (b: Balita) => {
    setQrTarget(b);
    await new Promise((r) => setTimeout(r, 50));
    if (qrCanvas.current) {
      QRCode.toCanvas(qrCanvas.current, String(b.id_balita), {
        width: 220,
        margin: 2,
        color: { dark: "#1e293b", light: "#ffffff" },
      });
    }
  };

  const downloadQR = () => {
    if (!qrCanvas.current || !qrTarget) return;
    const link = document.createElement("a");
    link.download = `QR_${(qrTarget.nama_balita || "").replace(/\s+/g, "_")}.png`;
    link.href = qrCanvas.current.toDataURL("image/png");
    link.click();
  };

  const filtered = balitaList.filter((b) =>
    (b.nama_balita || "").toLowerCase().includes(search.toLowerCase()),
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
              Data Balita Terdaftar
            </h2>
            <p className="text-sm text-slate-500 mt-0.5">
              Daftar seluruh balita di Posyandu
            </p>
          </div>
        </header>

        <div className="p-8 space-y-5" data-aos="fade-up">
          {msg && (
            <div className={`rounded-xl border px-4 py-3 text-sm font-semibold flex items-center justify-between ${
              msg.type === "error"
                ? "bg-rose-50 border-rose-200 text-rose-700"
                : "bg-emerald-50 border-emerald-200 text-emerald-700"
            }`}>
              <span>{msg.text}</span>
              <button
                onClick={() => setMsg(null)}
                className={msg.type === "error" ? "text-rose-400 hover:text-rose-600" : "text-emerald-400 hover:text-emerald-600"}
              >
                &times;
              </button>
            </div>
          )}

          <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm sm:p-6">
            {/* Judul Form */}
            <h3 className="text-base font-black text-slate-900 mb-6 flex items-center gap-2">
              <span className="h-4 w-1 rounded-full bg-emerald-500" />
              {editing ? "Edit Data Balita" : "Tambah Data Balita"}
            </h3>

            {/* Form Elemen dengan Grid Responsif */}
            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 gap-y-5 gap-x-6 sm:grid-cols-2"
            >
              {/* Input Nama Balita */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                  Nama Balita
                </label>
                <input
                  type="text"
                  value={form.nama_balita}
                  onChange={(e) =>
                    setForm({ ...form, nama_balita: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition duration-150 focus:border-[#0fb478] focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                  placeholder="Masukkan nama lengkap balita"
                  required
                />
              </div>

              {/* Input Tanggal Lahir */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                  Tanggal Lahir
                </label>
                <input
                  type="date"
                  value={form.tgl_lahir}
                  onChange={(e) =>
                    setForm({ ...form, tgl_lahir: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 outline-none transition duration-150 focus:border-[#0fb478] focus:bg-white focus:ring-4 focus:ring-emerald-500/10 [color-scheme:light]"
                  required
                />
              </div>

              {/* Dropdown Jenis Kelamin */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                  Jenis Kelamin
                </label>
                <div className="relative">
                  <select
                    value={form.jenis_kelamin}
                    onChange={(e) =>
                      setForm({ ...form, jenis_kelamin: e.target.value })
                    }
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 pr-10 text-sm text-slate-800 outline-none transition duration-150 focus:border-[#0fb478] focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                    required
                  >
                    <option value="">Pilih Jenis Kelamin</option>
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400">
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Input Nama Orang Tua */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                  Nama Orang Tua
                </label>
                <input
                  type="text"
                  value={form.nama_ortu}
                  onChange={(e) =>
                    setForm({ ...form, nama_ortu: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition duration-150 focus:border-[#0fb478] focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                  placeholder="Masukkan nama ibu atau ayah"
                  required
                />
              </div>

              {/* Input Alamat */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                  Alamat
                </label>
                <input
                  type="text"
                  value={form.alamat}
                  onChange={(e) => setForm({ ...form, alamat: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 placeholder-slate-400 outline-none transition duration-150 focus:border-[#0fb478] focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                  placeholder="Alamat rumah (opsional)"
                />
              </div>

              {/* Dropdown Lingkungan */}
              <div className="space-y-1.5">
                <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400">
                  Lingkungan
                </label>
                <div className="relative">
                  <select
                    value={form.lingkungan}
                    onChange={(e) =>
                      setForm({ ...form, lingkungan: e.target.value })
                    }
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 pr-10 text-sm text-slate-800 outline-none transition duration-150 focus:border-[#0fb478] focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                    required
                  >
                    <option value="">Pilih Lingkungan</option>
                    {lingkunganOpt.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                  <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400">
                    <svg
                      className="h-4 w-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M19 9l-7 7-7-7"
                      />
                    </svg>
                  </span>
                </div>
              </div>

              {/* Baris Tombol Aksi */}
              <div className="col-span-1 sm:col-span-2 flex gap-3 pt-2">
                <button
                  type="submit"
                  className="rounded-xl bg-[#0fb478] px-6 py-3 text-sm font-bold text-white shadow-md shadow-emerald-600/10 transition-all hover:bg-[#0d9e69] active:scale-[0.98]"
                >
                  {editing ? "Simpan Perubahan" : "Simpan Data"}
                </button>

                {editing && (
                  <button
                    type="button"
                    onClick={() => {
                      setForm(emptyForm);
                      setEditing(false);
                    }}
                    className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-500 transition-all hover:bg-slate-50 hover:text-slate-700 active:scale-[0.98]"
                  >
                    Batal
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="rounded-xl border border-slate-200/60 bg-white/70 p-5 shadow-sm overflow-x-auto">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-slate-900 mb-6 flex items-center gap-2">
                 <span className="h-4 w-1 rounded-full bg-emerald-500" />
                  Tambah Data Balita
                </h3>
              </div>
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white/80 px-4 py-2 text-sm outline-none transition focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10 w-full sm:w-56 placeholder-slate-400"
                placeholder="Ketik nama balita..."
              />
            </div>
            <table className="w-full text-sm border-collapse">
              <thead>
                {/* Menambahkan bg-slate-50/50 tipis agar area header memiliki kontras yang rapi */}
                <tr className="border-b border-slate-200/60 bg-slate-50/50 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3.5 px-4 font-bold font-sans whitespace-nowrap text-left">
                    ID
                  </th>
                  <th className="py-3.5 px-4 font-bold font-sans whitespace-nowrap text-left">
                    Nama Balita
                  </th>
                  <th className="py-3.5 px-4 font-bold font-sans whitespace-nowrap text-left">
                    Tgl Lahir
                  </th>
                  <th className="py-3.5 px-4 font-bold font-sans whitespace-nowrap text-left">
                    Jenis Kelamin
                  </th>
                  <th className="py-3.5 px-4 font-bold font-sans whitespace-nowrap text-left">
                    Ortu
                  </th>
                  <th className="py-3.5 px-4 font-bold font-sans whitespace-nowrap text-left">
                    Lingkungan
                  </th>
                  <th className="py-3.5 px-4 font-bold font-sans whitespace-nowrap text-center">
                    QR
                  </th>
                  <th className="py-3.5 px-4 font-bold font-sans whitespace-nowrap text-center">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((b) => (
                  <tr
                    key={b.id_balita}
                    className="border-b border-slate-100/80 hover:bg-emerald-50/20 transition-colors align-middle"
                  >
                    {/* Kolom ID */}
                    <td className="py-3 px-4 whitespace-nowrap text-slate-500 font-mono text-xs text-left">
                      {b.id_balita}
                    </td>

                    {/* Kolom Nama */}
                    <td className="py-3 px-4 whitespace-nowrap font-semibold text-slate-800 text-left">
                      {b.nama_balita}
                    </td>

                    {/* Kolom Tanggal Lahir */}
                    <td className="py-3 px-4 whitespace-nowrap text-slate-600 text-left">
                      {b.tgl_lahir
                        ? new Date(b.tgl_lahir).toLocaleDateString("id-ID")
                        : "-"}
                    </td>

                    {/* Kolom Jenis Kelamin (Sempurna di Tengah) */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-extrabold tracking-wide ${
                          b.jenis_kelamin === "Laki-laki"
                            ? "bg-sky-50 text-sky-700 border border-sky-300 py-1.5"
                            : "bg-rose-50 text-rose-700 border border-rose-300 py-1.5"
                        }`}
                      >
                        {b.jenis_kelamin}
                      </span>
                    </td>

                    {/* Kolom Nama Ortu */}
                    <td className="py-3 px-4 whitespace-nowrap text-slate-600 text-left">
                      {b.nama_ortu}
                    </td>

                    {/* Kolom Lingkungan */}
                    <td className="py-3 px-4 whitespace-nowrap text-left">
                      <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-600 border border-emerald-200/40">
                        {b.lingkungan}
                      </span>
                    </td>

                    {/* Kolom Tombol QR */}
                    <td className="py-3 px-4 whitespace-nowrap text-center">
                      <button
                        onClick={() => openQR(b)}
                        title="QR Code"
                        className="rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-600 border border-emerald-100 transition-all hover:bg-emerald-600 hover:text-white active:scale-95"
                      >
                        QR
                      </button>
                    </td>

                    {/* Kolom Aksi Utama */}
                    <td className="py-3 px-4 whitespace-nowrap text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleEdit(b)}
                          title="Edit"
                          className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-600 border border-blue-100 transition-all hover:bg-blue-600 hover:text-white active:scale-95"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(b.id_balita)}
                          title="Hapus"
                          className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-600 border border-rose-100 transition-all hover:bg-rose-600 hover:text-white active:scale-95"
                        >
                          Hapus
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}

                {/* State Jika Data Kosong */}
                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={8}
                      className="py-12 text-center text-xs font-bold tracking-wide text-slate-400 uppercase bg-slate-50/20"
                    >
                      Tidak ada data balita ditemukan
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {qrTarget && (
        <div
           className="animate-modal-in fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm"
          onClick={() => setQrTarget(null)}
        >
          <div
            className="relative rounded-2xl bg-white p-8 shadow-2xl max-w-sm w-full mx-4"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setQrTarget(null)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 text-xl leading-none"
            >
              &times;
            </button>
            <h3 className="text-lg font-bold text-slate-800 mb-1">
              QR Code Balita
            </h3>
            <p className="text-sm text-slate-400 mb-5">
              {qrTarget.nama_balita}
            </p>
            <div className="flex justify-center mb-4">
              <canvas
                ref={qrCanvas}
                className="rounded-xl border border-slate-100"
              />
            </div>
            <p className="text-xs text-slate-400 text-center mb-5">
              ID: {qrTarget.id_balita} &mdash; Scan untuk akses cepat saat
              pemeriksaan
            </p>
            <button
              onClick={downloadQR}
              className="w-full rounded-xl bg-emerald-500 py-2.5 text-sm font-bold text-white transition-all hover:bg-emerald-600 active:scale-[0.98] shadow-md shadow-emerald-600/10 flex items-center justify-center gap-2"
            >
              <svg
                className="w-4 h-4"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Download QR Image
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
