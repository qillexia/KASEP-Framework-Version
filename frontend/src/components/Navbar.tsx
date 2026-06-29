import Logo from "./Logo";

export default function Navbar() {
  return (
    // Menggunakan backdrop-blur-xl dan bg-white/60 agar efek transparansi (glassmorphism) lebih kuat
    <nav className="fixed inset-x-0 top-0 z-[100] border-b border-white/30 bg-white/60 backdrop-blur-xl shadow-sm transition-all duration-300">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        {/* LOGO & BRAND */}
        <div className="flex items-center gap-3 transition-opacity hover:opacity-90">
          {/* Logo ditaruh di dalam box kecil berlatar emerald-50 agar terlihat seperti aplikasi profesional */}
          <div className="flex h-9 w-9 items-center justify-center text-emerald-700 p-1">
            <div className="scale-[1.2]">
              <Logo />
            </div>
          </div>
          <div className="text-lg font-extrabold text-emerald-700 uppercase tracking-[0.1em]">
            KASEP
          </div>
        </div>

        {/* MENU NAVIGASI (DESKTOP) */}
        <div className="hidden items-center gap-8 text-sm font-semibold text-slate-600 md:flex">
          <a href="#hero" className="transition-colors hover:text-[#0fb478]">
            Beranda
          </a>
          <a href="#fitur" className="transition-colors hover:text-[#0fb478]">
            Fitur Utama
          </a>
          <a href="#edukasi" className="transition-colors hover:text-[#0fb478]">
            Pusat Edukasi
          </a>
        </div>

        {/* TOMBOL MASUK / CTA */}
        <div>
          <a
            href="#login"
            className="inline-flex items-center justify-center rounded-xl bg-[#0fb478] px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-600/10 transition-all hover:bg-[#0d9e69] active:scale-[0.98]"
          >
            Masuk
          </a>
        </div>
      </div>
    </nav>
  );
}
