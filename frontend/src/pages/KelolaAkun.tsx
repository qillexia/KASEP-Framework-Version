import { useState, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import { apiGetUsers, apiSaveUser, getUser } from "../services/api";
import type { User } from "../types";
import { useAlert } from "../contexts/useAlert";

const roleColors: Record<string, string> = {
  kader: "bg-emerald-50 text-emerald-600 border-emerald-200/30",
  ortu: "bg-blue-50 text-blue-500 border-blue-200/30",
  admin: "bg-purple-50 text-purple-500 border-purple-200/30",
};

const emptyForm = { username: "", nama: "", password: "", role: "ortu" };

export default function KelolaAkun() {
  const [activeMenu] = useState("Kelola Akun");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [editId, setEditId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const { showAlert, showConfirm } = useAlert();
  const currentUser = getUser();
  const isOrtu = currentUser?.role !== "kader" && currentUser?.role !== "admin";

  const handleMenuChange = (_name: string, hash: string) => {
    window.location.hash = hash;
    setMobileSidebarOpen(false);
  };

  const fetchData = () => {
    apiGetUsers().then(setUsers).catch(() => {});
  };

  useEffect(fetchData, []);

  const openCreate = () => {
    setForm(emptyForm);
    setEditId(null);
    setModalOpen(true);
  };

  const openEdit = (u: User) => {
    setForm({ username: u.username, nama: u.nama || "", password: "", role: u.role });
    setEditId(u.id ?? null);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.username.trim()) return;
    setSaving(true);
    try {
      const action = editId ? "update" : "create";
      const payload: Record<string, unknown> = { action, ...form };
      if (editId) payload.id = editId;
      const res = await apiSaveUser(payload);
      await showAlert(res.success ? "Berhasil" : "Gagal", res.message);
      if (res.success) {
        closeModal();
        fetchData();
      }
    } catch {
      await showAlert("Gagal", "Gagal menyimpan akun.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number | undefined) => {
    if (!id) return;
    const ok = await showConfirm("Konfirmasi", "Hapus akun ini?");
    if (!ok) return;
    try {
      const res = await apiSaveUser({ action: "delete", id });
      await showAlert(res.success ? "Berhasil" : "Gagal", res.message);
      if (res.success) fetchData();
    } catch {
      await showAlert("Gagal", "Gagal menghapus akun.");
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-800">
      <Sidebar activeMenu={activeMenu} onMenuChange={handleMenuChange} isMobileOpen={mobileSidebarOpen} onMobileClose={() => setMobileSidebarOpen(false)} />

      <main className="flex-1 lg:pl-64">
        <header className="flex flex-wrap items-center gap-3 border-b border-slate-200/60 bg-white/50 px-4 py-4 sm:px-8 sm:py-5">
          <button onClick={() => setMobileSidebarOpen(true)} className="flex items-center justify-center rounded-lg border border-slate-200/60 bg-white p-2 text-slate-600 lg:hidden">
            <span className="material-symbols-outlined text-xl">menu</span>
          </button>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">Manajemen Akun Pengguna</h2>
            <p className="text-sm text-slate-500 mt-0.5">Buat dan atur hak akses untuk Kader dan Orang Tua Balita</p>
          </div>
        </header>

        <div className="p-8 space-y-5" data-aos="fade-up">
          <div className="flex items-center justify-between">
            <h3 className="text-l font-bold text-slate-800 flex items-center gap-3">
              <span className="h-3.5 w-1 rounded-full bg-emerald-500" />
              Daftar Pengguna
            </h3>
            {!isOrtu && (
              <button onClick={openCreate}
                className="rounded-lg bg-emerald-500 px-5 py-3 text-sm font-bold text-white transition-all hover:bg-emerald-600 active:scale-[0.98]">
                Tambah Akun
              </button>
            )}
          </div>

          <div className="rounded-xl border border-slate-200/60 bg-white/70 p-5 shadow-sm overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200/60 text-left text-xs font-bold uppercase tracking-wider text-slate-400">
                  <th className="pb-3 pr-4">ID</th>
                  <th className="pb-3 pr-4">Username</th>
                  <th className="pb-3 pr-4">Nama</th>
                  <th className="pb-3 pr-4">Role</th>
                  <th className="pb-3 pr-4">Status</th>
                  <th className="pb-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {users.filter((u) => (isOrtu ? u.id === currentUser?.id_user : true)).map((u) => (
                  <tr key={u.id} className="border-b border-slate-100/80 hover:bg-emerald-50/30 transition-colors">
                    <td className="py-3 pr-4 text-slate-500">{u.id}</td>
                    <td className="py-3 pr-4 font-bold text-slate-800">{u.username}</td>
                    <td className="py-3 pr-4 text-slate-600">{u.nama}</td>
                    <td className="py-3 pr-4">
                      <span className={`inline-block rounded-full border px-3 py-1 text-[10px] font-bold uppercase ${roleColors[u.role] || "bg-slate-50 text-slate-500"}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3 pr-4">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600">
                        <span className="flex h-2 w-2 rounded-full bg-emerald-500" />
                        aktif
                      </span>
                    </td>
                    <td className="py-3 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button onClick={() => openEdit(u)} className="rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-500 transition-all hover:bg-blue-100">Edit</button>
                        {!isOrtu && (
                          <button onClick={() => handleDelete(u.id)} className="rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-500 transition-all hover:bg-rose-100">Hapus</button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      {modalOpen && (
        <div className="animate-modal-in fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm p-4" onClick={closeModal}>
          <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button onClick={closeModal} className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 text-xl leading-none">&times;</button>
            <h3 className="text-base font-black text-slate-900 mb-5 flex items-center gap-2">
              <span className="h-4 w-1 rounded-full bg-emerald-500" />
              {editId ? "Edit Akun" : "Tambah Akun Baru"}
            </h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Username</label>
                  <input type="text" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10" required />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Nama Lengkap</label>
                  <input type="text" value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10" />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Password {editId && <span className="font-normal normal-case tracking-normal text-slate-400">(biarkan kosong jika tidak diubah)</span>}</label>
                  <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10"
                    required={!editId} />
                </div>
                <div className="space-y-1.5">
                  <label className="block text-[10px] font-extrabold uppercase tracking-widest text-slate-400">Role</label>
                  <div className="relative">
                    <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}
                      disabled={isOrtu}
                      className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 pr-10 text-sm text-slate-800 outline-none transition focus:border-emerald-400 focus:bg-white focus:ring-4 focus:ring-emerald-500/10 disabled:opacity-60 disabled:cursor-not-allowed">
                      <option value="ortu">Orang Tua</option>
                      <option value="kader">Kader</option>
                      <option value="admin">Admin</option>
                    </select>
                    <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-400">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" /></svg>
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex gap-3 pt-1">
                <button type="submit" disabled={saving}
                  className="flex-1 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-white shadow-md shadow-emerald-600/10 transition-all hover:bg-emerald-600 active:scale-[0.98] disabled:opacity-50">
                  {saving ? "Menyimpan..." : editId ? "Simpan Perubahan" : "Simpan"}
                </button>
                <button type="button" onClick={closeModal}
                  className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-bold text-slate-500 transition-all hover:bg-slate-50 active:scale-[0.98]">Batal</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
