import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

function Hero() {
  return (
    <section id="hero" data-aos="fade-up" data-aos-duration="800" className="relative w-full min-h-screen flex items-center overflow-hidden bg-gradient-to-b from-[#f4fbf9] via-slate-50 to-slate-100 px-6 py-20 lg:py-0">
      <div className="absolute -left-40 top-0 h-[600px] w-[600px] rounded-full bg-emerald-100/40 blur-[120px] pointer-events-none" />
      <div className="absolute right-0 bottom-0 h-[600px] w-[600px] rounded-full bg-sky-100/50 blur-[130px] pointer-events-none" />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl gap-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div className="space-y-8 text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/60 bg-emerald-50 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-700 shadow-sm">
            <svg className="h-4 w-4 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Platform Posyandu Digital
          </div>
          <div className="space-y-5">
            <h1 className="max-w-3xl text-4xl font-black tracking-tight text-slate-950 sm:text-5xl lg:text-6xl lg:leading-[1.1]">
              Kontrol Anak Sehat <br />
              <span className="bg-gradient-to-r from-[#0fb478] to-sky-500 bg-clip-text text-transparent">
                & Edukasi Posyandu
              </span>
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">
              Pantau tumbuh kembang balita dengan akurasi standard <span className="font-semibold text-slate-800">Z-Score WHO</span>, akses edukasi gizi cerdas, dan kelola jadwal dengan efisien dalam antarmuka yang bersih.
            </p>
          </div>
          <div className="flex flex-col gap-3.5 sm:flex-row">
            <a href="#login" className="inline-flex items-center justify-center rounded-xl bg-[#0fb478] px-8 py-3.5 text-sm font-semibold text-white shadow-lg shadow-emerald-600/20 transition-all hover:bg-[#0d9e69] hover:shadow-xl hover:shadow-emerald-600/30 active:scale-[0.98]">
              Mulai Sekarang
            </a>
            <a href="#fitur" className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-8 py-3.5 text-sm font-semibold text-slate-700 shadow-sm transition-all hover:border-slate-300 hover:bg-slate-50 active:scale-[0.98]">
              Pelajari Fitur
            </a>
          </div>
        </div>

          <div className="relative mx-auto w-full max-w-md lg:max-w-none">
            <div className="absolute -inset-1 rounded-[40px] bg-gradient-to-tr from-emerald-500 to-sky-400 opacity-20 blur-xl" />
            <div className="animate-float-tilt relative rounded-[32px] border border-slate-200/80 bg-white/95 p-6 shadow-[0_20px_60px_rgba(0,0,0,0.08),0_8px_20px_rgba(16,185,129,0.06)] backdrop-blur-sm sm:p-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-5">
              <div className="flex items-center gap-3">
                <div className="h-3 w-3 rounded-full bg-rose-400" />
                <div className="h-3 w-3 rounded-full bg-amber-400" />
                <div className="h-3 w-3 rounded-full bg-emerald-400" />
              </div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">KASEP Live Preview</span>
            </div>
            <div className="mt-6 flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/50 p-4">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 font-bold text-sm">AZ</div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800">Haqil Abdillah</h4>
                  <p className="text-xs text-slate-400">Laki-laki • 24 Bulan</p>
                </div>
              </div>
              <span className="rounded-full bg-emerald-50 border border-emerald-200/50 px-2.5 py-1 text-xs font-bold text-emerald-700">Gizi Baik</span>
            </div>
            <div className="mt-4 rounded-2xl bg-gradient-to-r from-emerald-600 to-[#0fb478] p-5 text-white">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/20">
                  <svg className="h-5 w-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="space-y-1">
                  <h3 className="text-sm font-bold tracking-wide">Kalkulator Otomatis</h3>
                  <p className="text-xs text-emerald-50/80 leading-relaxed">
                    Sistem langsung mengeluarkan status pertumbuhan balita secara realtime begitu data diinput kader.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function FeatureCard({ title, description, icon }: { title: string; description: string; icon: string }) {
  return (
    <div className="rounded-[28px] border border-slate-200 bg-white p-8 text-center shadow-sm transition hover:-translate-y-1 hover:shadow-xl">
      <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center text-emerald-700">
        <span className="material-symbols-outlined text-3xl">{icon}</span>
      </div>
      <h3 className="text-xl font-bold text-slate-900">{title}</h3>
      <p className="mt-4 text-sm leading-7 text-slate-600">{description}</p>
    </div>
  )
}

const features = [
  { title: 'Kalkulator Z-Score WHO', description: 'Perhitungan otomatis status gizi balita dengan akurasi tinggi menggunakan standar WHO terkini.', icon: 'speed' },
  { title: 'Jadwal & Notifikasi', description: 'Pengingat pintar untuk jadwal Posyandu, imunisasi, dan penimbangan balita.', icon: 'notifications' },
  { title: 'Rekam Medis Digital', description: 'Pantau riwayat pertumbuhan secara visual melalui grafik interaktif yang mudah dibaca.', icon: 'monitoring' },
]

function Features() {
  return (
    <section id="fitur" data-aos="fade-up" className="bg-slate-50 px-6 py-20">
      <div className="mx-auto max-w-7xl">
        <div className="mb-14 text-center">
          <span className="text-sm font-bold uppercase tracking-[0.3em] text-emerald-600">Platform Cerdas</span>
          <h2 className="mt-4 text-3xl font-black text-slate-950 sm:text-4xl">Pemantauan Terpadu</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
          {features.map((feature, i) => (
            <div key={feature.title} data-aos="fade-up" data-aos-delay={i * 150}>
              <FeatureCard {...feature} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function EducationSection() {
  return (
    <section id="edukasi" data-aos="fade-up" className="px-6 py-20">
      <div className="mx-auto grid max-w-7xl gap-10 rounded-[40px] border border-slate-200 bg-white p-8 shadow-sm md:grid-cols-[0.9fr_1fr] lg:p-14">
        <div data-aos="fade-right" data-aos-delay="100" className="space-y-6">
          <span className="text-sm font-semibold uppercase tracking-[0.3em] text-emerald-600">Pusat Edukasi</span>
          <h2 className="text-3xl font-black text-slate-950 sm:text-4xl">Wawasan Pola Asuh & Gizi</h2>
          <p className="max-w-xl text-base leading-8 text-slate-600">
            KASEP membimbing orang tua dan kader melalui artikel ringkas dan kuis interaktif untuk meningkatkan pemahaman gizi anak.
          </p>
        </div>
        <div data-aos="fade-left" data-aos-delay="200" className="grid gap-4">
          <div className="flex gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-6 transition hover:border-emerald-200">
            <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-amber-100 text-amber-700 text-2xl">
              <span className="material-symbols-outlined">restaurant_menu</span>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Resep MPASI Lokal</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">Panduan nutrisi berbahan dasar pangan lokal yang terjangkau.</p>
            </div>
          </div>
          <div className="flex gap-4 rounded-3xl border border-slate-200 bg-slate-50 p-6 transition hover:border-sky-200">
            <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-sky-100 text-sky-700 text-2xl">
              <span className="material-symbols-outlined">quiz</span>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Kuis Pengetahuan</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">Uji dan tingkatkan pemahaman gizi melalui kuis interaktif.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function CTA() {
  return (
    <section data-aos="fade-up" data-aos-duration="900" className="px-6 py-20">
      <div className="mx-auto max-w-5xl rounded-[40px] bg-slate-950 px-8 py-16 text-center text-white shadow-2xl shadow-slate-950/30 sm:px-12">
        <h2 className="text-3xl font-black sm:text-4xl">Siap Wujudkan Generasi Bebas Stunting?</h2>
        <p className="mx-auto mt-6 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
          Mulai gunakan sistem Posyandu digital yang bersih, efisien, dan fokus pada kesehatan masa depan.
        </p>
        <a href="#login" className="mt-10 inline-flex items-center justify-center rounded-full bg-emerald-600 px-8 py-3 text-base font-semibold text-white transition hover:bg-emerald-500">
          Masuk ke Aplikasi
        </a>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <div className="home-wrapper bg-slate-50 text-slate-900">
      <Navbar />
      <main>
        <Hero />
        <Features />
        <EducationSection />
        <CTA />
      </main>
      <Footer />
    </div>
  )
}
