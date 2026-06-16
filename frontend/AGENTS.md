# AGENTS.md — KASEP Frontend

**KASEP** (Kontrol Anak Sehat & Edukasi Posyandu) — Posyandu platform for Desa Windusengkahan. WHO Z-Score growth tracking. Hash-routed SPA.

## Commands

| Command | Action |
|---------|--------|
| `npm run dev` | Vite dev server (frontend only, port 5173) |
| `npm run dev:all` | Backend (port 4000) + frontend concurrently |
| `npm run build` | `tsc -b && vite build` (typecheck first, then build) |
| `npm run lint` | ESLint v10 flat config |
| `npm run preview` | Preview production build |

Use **npm**. No test framework installed.

## Architecture

- **Hash routing** — no react-router-dom. Map in `src/App.tsx`:
  `home`, `login`, `dashboard`, `data-balita`, `zscore`, `pemeriksaan-input`, `pemeriksaan-riwayat`, `jadwal-posyandu`, `ai-assistant`, `kuis-kader`, `mulai-kuis`, `kelola-akun`, `laporan-posyandu`
- **No path aliases** — all imports relative.
- **Icons**: `material-symbols-outlined` (Google Material Symbols)
- **Font**: Manrope (Google Fonts)
- **Language**: Indonesian (`lang="id"`)
- **State**: `useState` + `useEffect` only + one `AlertContext` (src/contexts/). No other state management.
- **CSS**: Tailwind utility classes only. `App.css` is dead from template.
- **Auth**: `localStorage` key `kasep_user`. Helpers: `getUser()`, `setUser()`, `clearUser()`, `isLoggedIn()` in `src/services/api.ts`.
- **API proxy**: Vite proxies `/api` → `http://localhost:4000`
- **AOS** (Animate On Scroll): initialized in `App.tsx` with `duration: 400, once: true, easing: "ease-out-cubic"`
- **modal overlays**: use `animate-modal-in` + `backdrop-blur-sm`. Do NOT add `bg-black/40`.
- **index.css**: Tailwind directives + global fade-in on `.home-wrapper` + smooth scroll

## TypeScript

- `verbatimModuleSyntax: true` → use `import type` for type-only imports
- `noUnusedLocals: true`, `noUnusedParameters: true`
- `erasableSyntaxOnly: true` → no enums, no namespaces, no parameter properties
- Two tsconfig references: `tsconfig.app.json` (`src/`) + `tsconfig.node.json` (`vite.config.ts`)

## Project structure

| Path | Content |
|------|---------|
| `src/pages/` | Route-level page components (one file per route) |
| `src/components/` | Sidebar, Navbar, Footer, Logo (SVG), AlertModal |
| `src/contexts/` | AlertContext, AlertProvider, useAlert (for confirm/alert dialogs) |
| `src/services/api.ts` | All API functions, auth helpers |
| `src/types/index.ts` | TypeScript interfaces (Balita, Pemeriksaan, User, LaporanStats, etc.) |

## Sibling backend

Express v5 + MySQL2 at `../backend/`. Routes under `src/routes/`: `auth`, `balita`, `pemeriksaan`, `jadwal`, `dashboard`, `laporan`, `kuis`, `users`, `ai-chat`. DB config in `.env` (DB_HOST, DB_USER, DB_PASS, DB_NAME, PORT=4000, GEMINI_API_KEY). Run with `npm --prefix ../backend run dev`. DB dump at `../backend/database/database.sql`. Build: `npm --prefix ../backend run build` (tsc). Dev uses `tsx watch`, no `ts-node-dev`.

## Custom Tailwind animations (tailwind.config.cjs)

`animate-modal-in` (scale+fade), `animate-fade-slide-down`, `animate-float`, `animate-float-tilt` through `animate-float-tilt-4` (translateY + rotate).

## Repo-specific gotchas

- Database stores `jenis_kelamin` as full text `"Laki-laki"`/`"Perempuan"` (not `L`/`P`)
- Laporan endpoint `/api/laporan-stats` expects query params `bulan`, `tahun`, `lingkungan`; returns `total_balita`, `count_ditimbang`, `count_bermasalah`, `cakupan_layanan`, `status_dist`, `trend`, `table_data` (with `umur_bulan`, `stunting` fields)
- Export PDF uses `window.print()` with `@media print` CSS (no html2canvas/jspdf)
- PHP reference implementation at `../../php-version/` — consult for feature parity
- Pre-existing ESLint warnings (safe to ignore, do NOT try to fix): `AIAssistant.tsx:32` missing dep `user`, `LaporanPosyandu.tsx:38` missing dep `fetchData`
- Chart.js zoom plugin (`chartjs-plugin-zoom`) is installed — wheel/pinch zoom + drag pan on KMS charts
- Backend AI chat requires `GEMINI_API_KEY` in `.env` (gitignored); falls back to "Sistem belum siap" if missing
- `main.tsx` wraps `<App>` in `<AlertProvider>` — confirm/alert dialogs available app-wide via `useAlert()`
