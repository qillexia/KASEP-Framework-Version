# KASEP

**Kontrol Anak Sehat & Edukasi Posyandu**

Platform informasi dan monitoring posyandu untuk Desa Windusengkahan. Mencatat data balita, pemeriksaan rutin, jadwal posyandu, edukasi kader melalui kuis, dan menghasilkan laporan status gizi berbasis Z-Score WHO.

## Tech Stack

| Layer | Teknologi |
|-------|-----------|
| Frontend | React 19 + TypeScript + Vite + Tailwind CSS 3 |
| Backend | Express 5 + TypeScript + MySQL2 |
| Database | MySQL 8 (via mysql2/promise pool) |
| AI Chat | Gemini API (opsional) |

## Struktur Project

```
kasep/
├── frontend/          # React SPA (hash-routed)
│   ├── src/
│   │   ├── pages/     # Route-level components
│   │   ├── components/# Sidebar, Navbar, Footer, AlertModal
│   │   ├── contexts/  # AlertContext
│   │   ├── services/  # API client & auth helpers
│   │   └── types/     # TypeScript interfaces
│   └── AGENTS.md      # Frontend-specific dev guide
├── backend/           # Express REST API
│   ├── src/
│   │   ├── routes/    # auth, balita, pemeriksaan, jadwal, users, kuis, dashboard, laporan, ai-chat
│   │   ├── db.ts      # MySQL connection pool
│   │   └── index.ts   # Entrypoint
│   └── database/
│       └── database.sql  # Schema + seed data
└── AGENTS.md          # Repo-level dev guide
```

## Prerequisites

- **Node.js** 18+
- **npm**
- **MySQL** 8.0+

## Setup

### 1. Clone & install dependencies

```bash
cd frontend
npm install
cd ../backend
npm install
cd ..
```

### 2. Database

Buat database MySQL lalu import:

```bash
mysql -u root -p < backend/database/database.sql
```

### 3. Environment

Salin file `.env` di `backend/`:

```
DB_HOST=localhost
DB_USER=root
DB_PASS=
DB_NAME=kasep_db
PORT=4000
GEMINI_API_KEY=your_key_here
```

> `GEMINI_API_KEY` bersifat opsional — AI chat akan menampilkan "Sistem belum siap" jika tidak dikonfigurasi.

### 4. Jalankan development server

Dari direktori `frontend/`:

```bash
npm run dev:all
```

Menjalankan backend (port 4000) dan frontend (port 5173) secara bersamaan.

Atau jalankan secara terpisah:

```bash
# Terminal 1 - Backend
npm --prefix ../backend run dev

# Terminal 2 - Frontend
npm run dev
```

## Commands

Semua command dijalankan dari `frontend/`:

| Perintah | Fungsi |
|----------|--------|
| `npm run dev` | Frontend dev server saja |
| `npm run dev:all` | Backend + Frontend bersamaan |
| `npm run build` | Typecheck + Vite build |
| `npm run lint` | ESLint |
| `npm run preview` | Preview production build |
| `npm --prefix ../backend run dev` | Backend dev server |
| `npm --prefix ../backend run build` | Compile backend (tsc) |

## Default Akun

| Username | Password | Role |
|----------|----------|------|
| `admin` | `admin123` | Admin |
| `kades` | `kades123` | Kepala Desa |
| `kader_siti` | `kader123` | Kader |
| `ortu_budi` | `ortu123` | Orang Tua |

## API Endpoints

| Prefix | Route File | Deskripsi |
|--------|-----------|-----------|
| `POST /api/login` | `auth.ts` | Login (plaintext password) |
| `GET /api/balita` | `balita.ts` | Data balita |
| `POST /api/balita` | `balita.ts` | Tambah balita |
| `GET /api/pemeriksaan` | `pemeriksaan.ts` | Riwayat pemeriksaan |
| `POST /api/pemeriksaan` | `pemeriksaan.ts` | Input pemeriksaan |
| `GET/POST /api/jadwal` | `jadwal.ts` | Jadwal posyandu |
| `DELETE /api/jadwal/:id` | `jadwal.ts` | Hapus jadwal |
| `GET/POST /api/users` | `users.ts` | Kelola akun |
| `GET/POST /api/kuis/*` | `kuis.ts` | Paket, soal, hasil kuis |
| `GET /api/dashboard-stats` | `dashboard.ts` | Statistik dashboard |
| `GET /api/laporan-stats` | `laporan.ts` | Laporan (filter: bulan, tahun, lingkungan) |
| `POST /api/ai-chat` | `ai-chat.ts` | Chat dengan AI (Gemini) |

## Catatan

- **Auth**: Tidak menggunakan JWT/sesi. Cukup `localStorage` key `kasep_user`.
- **Hash routing**: Aplikasi menggunakan hash-based routing (`/#/dashboard`), bukan react-router-dom.
- **Export PDF**: Menggunakan `window.print()` + CSS `@media print`.
- **PHP version**: Terdapat versi PHP di `../php-version/` sebagai referensi fitur.
