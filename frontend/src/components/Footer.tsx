import Logo from './Logo'

export default function Footer() {
  const links = [
    { label: "Beranda", hash: "#home" },
    { label: "Fitur", hash: "#fitur" },
    { label: "Edukasi", hash: "#edukasi" },
    { label: "Login", hash: "#login" },
  ];

  return (
    <footer className="border-t border-slate-200 bg-emerald-100/50">
      <div className="mx-auto max-w-7xl px-6 py-14">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
          <div className="space-y-4">
            <div className="flex items-center gap-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl from-emerald-500 to-emerald-600 shadow-sm [&_svg]:*:h-5 [&_svg]:*:w-5">
                <div className="scale-[2]">
                  <Logo />
                </div>
              </div>
              <span className="text-xl font-extrabold uppercase tracking-[0.2em] text-emerald-600">KASEP</span>
            </div>
            <p className="max-w-xs text-sm leading-relaxed text-slate-500">
              Kontrol Anak Sehat &amp; Edukasi Posyandu — platform digital untuk monitoring tumbuh kembang balita di Desa Windusengkahan.
            </p>
          </div>

          <div className="space-y-3.5">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-slate-400">Navigasi</h4>
            <div className="flex flex-col gap-2.5">
              {links.map((link) => (
                <a key={link.hash} href={link.hash} className="text-sm text-slate-500 transition hover:text-emerald-600 hover:translate-x-0.5 inline-block">
                  {link.label}
                </a>
              ))}
            </div>
          </div>

          <div className="space-y-3.5">
            <h4 className="text-[11px] font-bold uppercase tracking-[0.15em] text-slate-400">Pengembang</h4>
            <p className="text-sm text-slate-500">Dibuat oleh Haqil Abdillah</p>
            <div className="flex flex-col gap-2.5">
              <a href="https://instagram.com/haqilabd" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm text-slate-500 transition hover:text-emerald-600 hover:translate-x-0.5">
                <svg className="h-4 w-4 text-[#E4405F]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                </svg>
                @haqilabd
              </a>
              <a href="https://github.com/qillexia" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm text-slate-500 transition hover:text-emerald-600 hover:translate-x-0.5">
                <svg className="h-4 w-4 text-[#181717]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
                </svg>
                @qillexia
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
