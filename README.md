# Todo Guru — monorepo

```
.
├── frontend/   Vue 3 + TypeScript + Vite (UI in src/ui, API client in src/api)
├── backend/    Go (net/http) + PostgreSQL — auth (JWT) + todos
└── .claude/    project rules + frontend-guard discipline
```

## Prerequisites
- Node ≥ 20
- Go ≥ 1.22  (installed at `~/.local/go`, on PATH via `~/.bashrc`)
- PostgreSQL 16  (a local user-space instance is set up in `~/pg` / `~/pgdata`, port 5433)

## Run (dev)
1. **Database** — start Postgres (in its own terminal):
   ```sh
   npm run db          # → start-db.sh: local Postgres on :5433
   ```
   (Or use any Postgres and set `DATABASE_URL` for the backend.)
2. **App** — frontend + backend together:
   ```sh
   npm install --prefix frontend   # first time
   npm run dev                     # Vite (:5173) + Go API (:8080); Vite proxies /api → :8080
   ```

Open the printed Vite URL. Register an account (data lives in Postgres).

## Configuration (env)
- **backend** (defaults baked in for dev — override in prod): `DATABASE_URL`, `JWT_SECRET`, `PORT`, `TOKEN_TTL`. See `backend/.env.example`.
- **frontend**: `VITE_API_BASE` (default `/api`). See `frontend/.env.example`.

## Quality
```sh
npm run type-check        # vue-tsc
npm run lint              # eslint
npm run lint:ui           # frontend-guard audit (UI discipline)
cd backend && go vet ./... && go build .
```

## Notes
- **Auth**: stateless JWT (HS256), bcrypt passwords; the frontend keeps the token in `localStorage` and sends `Authorization: Bearer`.
- **Guru logo animation**: `frontend/src/ui/GuruMark.vue` crossfades the two guru drawings on hover — `guru.png` (hands apart) → `active_guru.png` (hands together / namaste) — with a slow ease-in-out dissolve so it reads as the guru bringing his hands together.
