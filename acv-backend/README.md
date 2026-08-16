# Academic Collaborative Vault — Backend

Node.js + TypeScript + Express + Prisma (PostgreSQL) API for ACV.
Matches the routes the `acv-frontend` project already expects.

## 1. Requirements

- Node.js 18+
- A local PostgreSQL server (or Docker)

## 2. Setup

```bash
cd acv-backend
npm install          # also runs `prisma generate` automatically (postinstall)
cp .env.example .env
```

Edit `.env`:
```
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/acv?schema=public"
JWT_SECRET="change-this-to-a-long-random-string"
JWT_EXPIRES_IN="7d"
PORT=5000
CLIENT_ORIGIN="http://localhost:5173"
UPLOAD_DIR="uploads"
```

If you don't have Postgres running locally, the fastest option is Docker:
```bash
docker run --name acv-postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=acv -p 5432:5432 -d postgres:16
```

## 3. Create the database schema

```bash
npx prisma migrate dev --name init
```

This creates all tables (users, courses, memberships, categories, files, file_versions, tags, file_tags) from `prisma/schema.prisma`.

## 4. Run it

```bash
npm run dev
```

API listens on `http://localhost:5000`. Health check: `GET http://localhost:5000/health`.

## 5. Auth model

JWT bearer tokens. `POST /api/auth/register` and `POST /api/auth/login` return `{ token, user }`.
The frontend stores the token in `localStorage` and sends `Authorization: Bearer <token>` automatically.

## 6. Roles & permissions

Every course membership has a role: `ADMIN`, `MODERATOR`, or `MEMBER`. The user who creates a course
becomes its `ADMIN` automatically. Course-scoped routes (categories, member management) check role via
`requireCourseRole(minRole)` middleware.

## 7. File storage

Uploaded files are saved to disk under `uploads/<courseId>/<uuid>.<ext>` via Multer, and served statically
at `http://localhost:5000/uploads/...`. Each new version of a file gets its own row in `file_versions` and
its own file on disk — nothing is overwritten, so old versions stay downloadable.

## 8. Full route list

See the root project README for the combined route table and how frontend + backend talk to each other.

## 9. Inspecting the database

```bash
npx prisma studio
```
Opens a GUI at `http://localhost:5555` to browse/edit rows directly.
