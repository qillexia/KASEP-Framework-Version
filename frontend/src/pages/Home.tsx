import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

function Hero() {
  return (
    <section id="hero" data-aos="fade-up" data-aos-duration="1000" className="relative w-full min-h-[100vh] flex items-center bg-transparent px-6 py-32 lg:py-0">
      <div className="relative z-10 mx-auto grid w-full max-w-7xl gap-16 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div className="space-y-8 text-left">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200/50 bg-white/60 backdrop-blur-sm px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-600 shadow-[0_4px_20px_-4px_rgba(16,185,129,0.1)]">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            Platform Posyandu Masa Depan
          </div>
          <div className="space-y-6">
            <h1 className="max-w-3xl text-5xl font-black tracking-tight text-slate-900 sm:text-6xl lg:text-7xl lg:leading-[1.15]">
              Kontrol Anak <br />
              <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-sky-500 bg-clip-text text-transparent">
                Sehat & Cerdas
              </span>
            </h1>
            <p className="max-w-xl text-lg leading-relaxed text-slate-600">
              Ubah cara Anda mengelola Posyandu. Pantau tumbuh kembang balita dengan standar <span className="font-semibold text-emerald-600">Z-Score WHO</span>, analisis prediktif, dan edukasi interaktif dalam satu platform modern yang memukau.
            </p>
          </div>
          <div className="flex flex-col gap-4 sm:flex-row pt-4">
            <a href="#login" className="group relative inline-flex items-center justify-center overflow-hidden rounded-2xl bg-emerald-500 px-8 py-4 text-sm font-bold text-white shadow-[0_10px_40px_-10px_rgba(16,185,129,0.5)] transition-all hover:-translate-y-1 hover:shadow-[0_20px_40px_-10px_rgba(16,185,129,0.7)] active:scale-[0.98]">
              <span className="absolute inset-0 bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-500 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              <span className="relative flex items-center gap-2">
                Mulai Sekarang
                <svg className="h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </span>
            </a>
            <a href="#fitur" className="inline-flex items-center justify-center rounded-2xl border border-slate-200/80 bg-white/50 backdrop-blur-sm px-8 py-4 text-sm font-bold text-slate-700 shadow-sm transition-all hover:-translate-y-1 hover:border-slate-300 hover:bg-white hover:shadow-md active:scale-[0.98]">
              Jelajahi Fitur
            </a>
          </div>
        </div>

        <div className="relative mx-auto w-full max-w-md lg:max-w-none perspective-1000">
          <div className="absolute -inset-2 rounded-[40px] bg-gradient-to-tr from-emerald-400 via-teal-300 to-sky-400 opacity-30 blur-2xl animate-pulse" />
          <div className="relative rounded-[32px] border border-white/60 bg-white/70 p-6 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1),0_0_20px_rgba(16,185,129,0.1)] backdrop-blur-xl sm:p-8 transform transition-transform duration-500 hover:scale-[1.02] hover:-rotate-1">
            <div className="flex items-center justify-between border-b border-slate-200/60 pb-5">
              <div className="flex items-center gap-2.5">
                <div className="h-3.5 w-3.5 rounded-full bg-rose-400 shadow-sm" />
                <div className="h-3.5 w-3.5 rounded-full bg-amber-400 shadow-sm" />
                <div className="h-3.5 w-3.5 rounded-full bg-emerald-400 shadow-sm" />
              </div>
              <span className="flex items-center gap-1.5 text-xs font-bold text-slate-400 uppercase tracking-widest bg-slate-100/50 px-3 py-1 rounded-full">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                KASEP Live
              </span>
            </div>
            
            <div className="mt-6 flex flex-col gap-4">
              <div className="flex items-center justify-between rounded-2xl border border-white/80 bg-white/80 p-4 shadow-sm backdrop-blur-md transition-all hover:shadow-md hover:border-emerald-100">
                <div className="flex items-center gap-4">
                  <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-emerald-400 to-teal-500 text-white font-bold shadow-inner">
                    HA
                    <div className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-400" />
                  </div>
                  <div>
                    <h4 className="text-[15px] font-bold text-slate-800">Haqil Abdillah</h4>
                    <p className="text-xs font-medium text-slate-500">Laki-laki • 24 Bulan</p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-600 shadow-sm">Gizi Baik</span>
                  <span className="text-[10px] text-slate-400 font-semibold">Update: Hari ini</span>
                </div>
              </div>

              <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 p-6 text-white shadow-lg">
                <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-emerald-500/20 blur-2xl transition-all group-hover:bg-emerald-500/40" />
                <div className="relative z-10 flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-sm border border-white/10 shadow-inner">
                    <span className="material-symbols-outlined text-emerald-400 text-2xl">auto_awesome</span>
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-[15px] font-bold tracking-wide text-white">AI Analyzer Aktif</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Sistem mendeteksi tren pertumbuhan positif. Pertahankan pola asuh saat ini untuk hasil optimal.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

const features = [
  { title: 'Z-Score Presisi', description: 'Perhitungan otomatis status gizi balita dengan akurasi tinggi menggunakan standar WHO terkini.', icon: 'analytics', color: 'from-emerald-400 to-teal-500', bg: 'bg-emerald-50' },
  { title: 'Jadwal Pintar', description: 'Sistem pengingat pintar untuk jadwal Posyandu, imunisasi, dan penimbangan balita bulanan.', icon: 'calendar_month', color: 'from-sky-400 to-blue-500', bg: 'bg-sky-50' },
  { title: 'Rekam Visual', description: 'Pantau riwayat pertumbuhan secara visual melalui grafik interaktif yang indah dan mudah dipahami.', icon: 'monitoring', color: 'from-indigo-400 to-violet-500', bg: 'bg-indigo-50' },
  { title: 'Konsultasi AI', description: 'Chatbot asisten cerdas yang siap menjawab pertanyaan seputar gizi dan kesehatan ibu & anak.', icon: 'smart_toy', color: 'from-amber-400 to-orange-500', bg: 'bg-amber-50' },
  { title: 'Pusat Edukasi', description: 'Akses ratusan artikel ringkas dan tips pola asuh modern yang divalidasi oleh ahli gizi.', icon: 'menu_book', color: 'from-rose-400 to-pink-500', bg: 'bg-rose-50' },
  { title: 'Laporan Instan', description: 'Generate rekapitulasi data Posyandu bulanan dalam satu klik untuk pelaporan tingkat desa.', icon: 'description', color: 'from-slate-600 to-slate-800', bg: 'bg-slate-100' },
]

function Features() {
  return (
    <section id="fitur" className="relative bg-transparent px-6 py-24">
      <div className="relative mx-auto max-w-7xl z-10">
        <div className="mb-16 text-center" data-aos="fade-up">
          <span className="inline-block rounded-full bg-emerald-100 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-emerald-700 mb-4">Fitur Unggulan</span>
          <h2 className="mt-2 text-4xl font-black text-slate-900 sm:text-5xl">Ekosistem Digital <span className="text-emerald-500">Terpadu</span></h2>
          <p className="mt-4 text-slate-500 max-w-2xl mx-auto text-lg">Semua yang Anda butuhkan untuk memantau, mengelola, dan meningkatkan kualitas kesehatan balita di Posyandu.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <div key={f.title} data-aos="fade-up" data-aos-delay={i * 100} className="group relative rounded-3xl border border-slate-200 bg-white p-8 transition-all duration-300 hover:-translate-y-2 hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] hover:border-slate-300">
              <div className={`mb-6 inline-flex h-16 w-16 items-center justify-center rounded-2xl ${f.bg} shadow-inner transition-transform group-hover:scale-110 group-hover:-rotate-3`}>
                <span className={`material-symbols-outlined text-3xl bg-gradient-to-br ${f.color} bg-clip-text text-transparent`}>{f.icon}</span>
              </div>
              <h3 className="mb-3 text-xl font-bold text-slate-900 group-hover:text-emerald-600 transition-colors">{f.title}</h3>
              <p className="text-sm leading-relaxed text-slate-600">{f.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function EducationSection() {
  return (
    <section id="edukasi" className="relative px-6 py-24 bg-transparent">
      <div className="relative z-10 mx-auto max-w-7xl">
        <div className="overflow-hidden rounded-[40px] bg-white border border-slate-200/60 shadow-xl shadow-slate-200/50" data-aos="fade-up">
          <div className="grid lg:grid-cols-2">
            <div className="flex flex-col justify-center p-10 lg:p-16">
              <span className="inline-block rounded-full bg-sky-100 w-fit px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-sky-700 mb-6">Pusat Pengetahuan</span>
              <h2 className="text-4xl font-black text-slate-900 leading-[1.1] mb-6">Wawasan Pola Asuh & <br/><span className="text-sky-500">Nutrisi Cerdas</span></h2>
              <p className="text-lg text-slate-600 mb-10 leading-relaxed">
                Tingkatkan pemahaman Anda tentang gizi anak dengan pustaka interaktif kami. Belajar mengasuh anak tidak pernah semenyenangkan ini!
              </p>
              
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="group rounded-2xl bg-slate-50 p-6 border border-slate-100 transition-all hover:bg-white hover:shadow-lg hover:shadow-sky-100 hover:border-sky-200 cursor-pointer">
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-600 shadow-sm transition-transform group-hover:-translate-y-1">
                    <span className="material-symbols-outlined">ramen_dining</span>
                  </div>
                  <h3 className="font-bold text-slate-900 mb-2">Resep MPASI</h3>
                  <p className="text-sm text-slate-500">Panduan kreasi menu bergizi dari bahan lokal hemat biaya.</p>
                </div>
                <div className="group rounded-2xl bg-slate-50 p-6 border border-slate-100 transition-all hover:bg-white hover:shadow-lg hover:shadow-sky-100 hover:border-sky-200 cursor-pointer">
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 shadow-sm transition-transform group-hover:-translate-y-1">
                    <span className="material-symbols-outlined">extension</span>
                  </div>
                  <h3 className="font-bold text-slate-900 mb-2">Kuis Interaktif</h3>
                  <p className="text-sm text-slate-500">Uji pengetahuan Anda melalui modul gamifikasi yang seru.</p>
                </div>
              </div>
            </div>
            
            <div className="relative hidden lg:block bg-gradient-to-br from-sky-50 to-indigo-50/30 p-12 overflow-hidden border-l border-slate-100">
               <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMzAiIGN5PSIzMCIgcj0iMSIgZmlsbD0iIzAwMCIgZmlsbC1vcGFjaXR5PSIwLjEiLz48L3N2Zz4=')] opacity-50" />
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[300px] w-[300px] rounded-full bg-sky-200/50 blur-[80px]" />
               
               <div className="relative h-full w-full rounded-3xl border border-white/60 bg-white/50 backdrop-blur-md shadow-[0_20px_40px_rgba(0,0,0,0.05)] p-8 flex flex-col justify-center transform rotate-2 hover:rotate-0 transition-transform duration-500">
                 <div className="space-y-4">
                    <div className="h-4 w-1/3 bg-sky-200 rounded-full animate-pulse" />
                    <div className="h-8 w-3/4 bg-white rounded-lg shadow-sm" />
                    <div className="h-24 w-full bg-white rounded-lg shadow-sm mt-4 p-5 space-y-4">
                      <div className="h-3 w-full bg-slate-100 rounded-full" />
                      <div className="h-3 w-5/6 bg-slate-100 rounded-full" />
                      <div className="h-3 w-4/6 bg-slate-100 rounded-full" />
                    </div>
                    <div className="flex gap-3 mt-8">
                      <div className="h-10 w-28 bg-emerald-400 rounded-full shadow-md shadow-emerald-200" />
                      <div className="h-10 w-28 bg-rose-400 rounded-full shadow-md shadow-rose-200" />
                    </div>
                 </div>
               </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function CTA() {
  return (
    <section className="relative px-6 py-24 bg-transparent" data-aos="fade-up">
      <div className="relative z-10 mx-auto max-w-6xl overflow-hidden rounded-[40px] bg-slate-950 shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-900/40 via-slate-950 to-sky-900/40" />
        <div className="absolute top-0 right-0 h-[500px] w-[500px] -translate-y-1/2 translate-x-1/3 rounded-full bg-emerald-500/20 blur-[120px]" />
        <div className="absolute bottom-0 left-0 h-[500px] w-[500px] translate-y-1/2 -translate-x-1/3 rounded-full bg-sky-500/20 blur-[120px]" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMiIgY3k9IjIiIHI9IjIiIGZpbGw9IiNmZmZmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyIvPjwvc3ZnPg==')] pointer-events-none" />
        
        <div className="relative px-8 py-20 text-center sm:px-16 lg:py-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-2 text-xs font-bold uppercase tracking-widest text-emerald-400 mb-8 backdrop-blur-md">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
            Mari Bergabung
          </span>
          <h2 className="mx-auto max-w-3xl text-4xl font-black text-white sm:text-5xl lg:text-6xl leading-[1.1]">
            Wujudkan Generasi <br/><span className="bg-gradient-to-r from-emerald-400 to-sky-400 bg-clip-text text-transparent">Bebas Stunting</span>
          </h2>
          <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-slate-300">
            Tinggalkan cara lama. Beralih ke sistem Posyandu digital yang cepat, akurat, dan dirancang khusus untuk kemudahan kader serta orang tua.
          </p>
          <div className="mt-12 flex flex-col sm:flex-row justify-center gap-4">
            <a href="#login" className="group relative inline-flex items-center justify-center overflow-hidden rounded-full bg-emerald-500 px-10 py-4 text-base font-bold text-white shadow-[0_0_40px_-10px_rgba(16,185,129,0.8)] transition-all hover:scale-105 hover:shadow-[0_0_60px_-15px_rgba(16,185,129,1)] active:scale-95">
              <span className="absolute inset-0 bg-gradient-to-r from-emerald-400 via-teal-400 to-emerald-500 opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
              <span className="relative flex items-center gap-2">
                Mulai Gunakan KASEP
                <span className="material-symbols-outlined text-lg transition-transform group-hover:translate-x-1">arrow_forward</span>
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  return (
    <div className="home-wrapper relative bg-[#f8fafc] text-slate-900 selection:bg-emerald-200 selection:text-emerald-900 min-h-screen">
      {/* Global Dynamic Background Elements that span the whole page height */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {/* Hero Area */}
        <div className="absolute top-0 left-[-10%] h-[800px] w-[800px] rounded-full bg-emerald-300/20 blur-[120px] animate-[pulse_8s_ease-in-out_infinite]" />
        <div className="absolute top-[10%] right-[-5%] h-[700px] w-[700px] rounded-full bg-sky-300/20 blur-[120px] animate-[pulse_10s_ease-in-out_infinite_reverse]" />
        
        {/* Middle Area (Features & Education) */}
        <div className="absolute top-[35%] right-[20%] h-[600px] w-[600px] rounded-full bg-indigo-300/10 blur-[120px] animate-pulse" />
        <div className="absolute top-[50%] left-[-5%] h-[700px] w-[700px] rounded-full bg-rose-300/10 blur-[120px] animate-[pulse_12s_ease-in-out_infinite]" />
        <div className="absolute top-[70%] right-[10%] h-[800px] w-[800px] rounded-full bg-emerald-300/15 blur-[120px] animate-[pulse_9s_ease-in-out_infinite_reverse]" />
        
        {/* Bottom Area (CTA) */}
        <div className="absolute bottom-[5%] left-[10%] h-[600px] w-[600px] rounded-full bg-sky-300/15 blur-[120px] animate-[pulse_11s_ease-in-out_infinite]" />

        {/* Global Grid Pattern */}
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMiIgY3k9IjIiIHI9IjIiIGZpbGw9IiNlNWEwZWMiIGZpbGwtb3BhY2l0eT0iMC4wNSIvPjwvc3ZnPg==')] opacity-50 [mask-image:linear-gradient(to_bottom,white_5%,transparent_95%)]" />
      </div>

      <div className="relative z-10">
        <Navbar />
        <main>
          <Hero />
          <Features />
          <EducationSection />
          <CTA />
        </main>
        <Footer />
      </div>
    </div>
  )
}
