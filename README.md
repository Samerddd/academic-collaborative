# Academic Collaborative Vault

One repository, two apps: a Node.js/Express/Prisma/PostgreSQL backend and a
React/Vite/TypeScript frontend, sitting side by side.

```
academic-collaborative-vault/
├── acv-backend/     ← API server (port 5000)
└── acv-frontend/    ← React app (port 5173)
```

They stay as two separate Node projects with their own `package.json` — that's normal
and correct for a full-stack app. You open this whole folder in VS Code once, then run
each side in its own terminal.

## Quick start (VS Code)

1. Open this folder in VS Code: **File → Open Folder → `academic-collaborative-vault`**
2. Open a terminal (`` Ctrl+` ``) and split it into two panes (icon in the top-right of the terminal panel).

**Left pane — backend:**
```bash
cd acv-backend
npm install
cp .env.example .env
# edit .env with your Postgres connection string, then:
npx prisma migrate dev --name init
npm run dev
```

**Right pane — frontend:**
```bash
cd acv-frontend
npm install
cp .env.example .env
npm run dev
```

3. Open `http://localhost:5173` in your browser, register an account, and go.

Full details for each side (env vars, database setup, route list) are in
`acv-backend/README.md` and `acv-frontend/README.md`.

## Requirements

- Node.js 18+
- PostgreSQL (local install or Docker — see `acv-backend/README.md`)

## How they connect

The frontend's `.env` has `VITE_API_BASE_URL=http://localhost:5000/api`, pointing straight
at the backend. The backend's `.env` has `CLIENT_ORIGIN=http://localhost:5173`, which it uses
to configure CORS so the browser is allowed to call it. No other wiring needed — just make
sure both `npm run dev` processes are running at the same time.
