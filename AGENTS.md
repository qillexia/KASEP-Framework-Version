# AGENTS.md — KASEP

**KASEP** (Kontrol Anak Sehat & Edukasi Posyandu) — Posyandu platform for Desa Windusengkahan.

Two independent packages in one repo:

| Package | Tech | Entrypoint | Port |
|---------|------|------------|------|
| `frontend/` | React 19 + Vite + Tailwind | `src/main.tsx` | 5173 |
| `backend/` | Express 5 + MySQL2 + TypeScript | `src/index.ts` | 4000 |

## Commands

Run from `frontend/` (has `concurrently` for both):

| Command | Action |
|---------|--------|
| `npm run dev` | Frontend Vite dev server only |
| `npm run dev:all` | Backend + frontend concurrently |
| `npm run build` | `tsc -b && vite build` (typecheck first) |
| `npm run lint` | ESLint v10 flat config |
| `npm --prefix ../backend run dev` | Backend dev server only |
| `npm --prefix ../backend run build` | `tsc` (compile to `dist/`) |

No test framework installed in either package.

## Architecture

- **Frontend**: Hash-routed SPA (no react-router-dom). Route map in `frontend/src/App.tsx:40-53`. All state via `useState`/`useEffect` + one `AlertContext`. No state management library.
- **Backend**: Express routes under `backend/src/routes/` — `auth`, `balita`, `pemeriksaan`, `jadwal`, `users`, `kuis`, `dashboard`, `laporan`, `ai-chat`.
- **API proxy**: Vite proxies `/api` → `http://localhost:4000` (`frontend/vite.config.ts:8-12`).
- **Auth**: Plaintext password comparison. No JWT/sessions. User stored in `localStorage` key `kasep_user`.
- **DB**: MySQL via mysql2/promise connection pool. Schema dump at `backend/database/database.sql`. DB name `kasep_db`.

## Backend quirks

- Dev runner: `tsx watch` (not `ts-node-dev`). Production build: `tsc` → `dist/`.
- Uses `verbatimModuleSyntax: true` → `import type` for type-only imports.
- `noUncheckedIndexedAccess: true` in tsconfig — array access returns `T | undefined`.
- `.env` (gitignored) must contain `DB_HOST`, `DB_USER`, `DB_PASS`, `DB_NAME`, `PORT`, `GEMINI_API_KEY`.
- Gemini API key is for AI chat; falls back to "Sistem belum siap" if missing/misconfigured.
- Default login creds in DB dump: `admin`/`admin123`, `kades`/`kades123`, `kader_siti`/`kader123`, etc.
- Database stores `jenis_kelamin` as full text `"Laki-laki"`/`"Perempuan"`.

## Frontend

See `frontend/AGENTS.md` for full frontend details (routing, CSS, icons, TypeScript quirks, known lint warnings, etc.).
