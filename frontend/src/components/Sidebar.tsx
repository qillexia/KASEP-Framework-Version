import Logo from "./Logo";
import { clearUser, getUser } from "../services/api";

const allMenuItems = [
  { name: "Dashboard", icon: "dashboard", hash: "dashboard" },
  { name: "Data Balita", icon: "groups", hash: "data-balita" },
  { name: "Kalkulator Z-Score", icon: "calculate", hash: "zscore" },
  { name: "Input Pemeriksaan", icon: "edit_note", hash: "pemeriksaan-input" },
  { name: "Riwayat Pemeriksaan", icon: "history", hash: "pemeriksaan-riwayat" },
  { name: "Jadwal Posyandu", icon: "calendar_month", hash: "jadwal-posyandu" },
  { name: "AI Assistant", icon: "smart_toy", hash: "ai-assistant" },
  { name: "Kelola Kuis", icon: "quiz", hash: "kuis-kader" },
  { name: "Mulai Kuis", icon: "quiz", hash: "mulai-kuis" },
  { name: "Kelola Akun", icon: "manage_accounts", hash: "kelola-akun" },
  { name: "Laporan Posyandu", icon: "bar_chart", hash: "laporan-posyandu" },
];

const ortuItems = new Set(["Dashboard", "Kalkulator Z-Score", "Riwayat Pemeriksaan", "Jadwal Posyandu", "AI Assistant", "Mulai Kuis", "Kelola Akun"]);

const kadesItems = new Set(["Dashboard", "Kalkulator Z-Score", "Riwayat Pemeriksaan", "Jadwal Posyandu", "AI Assistant", "Mulai Kuis", "Kelola Akun", "Laporan Posyandu"]);

/** Items only visible to ortu/kades (not to kader/admin) */
const ortuOnlyItems = new Set(["Mulai Kuis"]);

const menuItems = allMenuItems.filter((item) => {
  const user = getUser();
  if (!user) return true;
  if (user.role === "kader" || user.role === "admin") {
    return !ortuOnlyItems.has(item.name);
  }
  if (user.role === "kades") {
    return kadesItems.has(item.name);
  }
  return ortuItems.has(item.name);
});

interface SidebarProps {
  activeMenu: string;
  onMenuChange: (name: string, hash: string) => void;
  isMobileOpen: boolean;
  onMobileClose: () => void;
}

export default function Sidebar({ activeMenu, onMenuChange, isMobileOpen, onMobileClose }: SidebarProps) {
  return (
    <>
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm lg:hidden"
          onClick={onMobileClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-slate-200/60 bg-white/70 backdrop-blur-xl p-5 justify-between transition-transform duration-300 lg:translate-x-0 lg:z-20 ${
          isMobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="space-y-6">
          <div className="flex flex-col items-center justify-center px-2 py-4 text-center">
            <div className="flex mt-10 mb-5 w-16 items-center justify-center">
              <div className="scale-[2.7]">
                <Logo />
              </div>
            </div>
            <div className="mt-5 text-xl font-bold uppercase tracking-[0.1em] text-slate-900">
              KASEP
            </div>
          </div>

            <nav className="space-y-1">
            {menuItems.map((item) => {
              const isActive = activeMenu === item.name;
              return (
                <button
                  key={item.name}
                  onClick={() => {
                    onMenuChange(item.name, item.hash);
                    onMobileClose();
                  }}
                  className={`flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-bold transition-all duration-200 ${
                    isActive
                      ? "bg-emerald-50 text-emerald-600 shadow-sm shadow-emerald-200/50"
                      : "text-slate-500 hover:bg-white/60 hover:text-slate-700"
                  }`}
                >
                  <span
                    className={`material-symbols-outlined text-[20px] ${isActive ? "text-emerald-600" : "text-slate-400"}`}
                  >
                    {item.icon}
                  </span>
                  {item.name}
                </button>
              );
            })}
          </nav>
        </div>

        <button
          onClick={() => { clearUser(); window.location.hash = "#home"; window.location.reload(); }}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-300/80 bg-gradient-to-r from-rose-50/60 to-rose-50/30 py-2.5 text-sm font-bold text-rose-500 transition-all duration-200 hover:from-rose-100/80 hover:to-rose-100/50 hover:text-rose-600 active:scale-[0.98]"
        >
          <span className="material-symbols-outlined text-[20px]">logout</span>
          Keluar
        </button>
      </aside>
    </>
  );
}
