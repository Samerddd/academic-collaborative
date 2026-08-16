# Academic Collaborative Vault — Frontend

React + Vite + TypeScript + Tailwind CSS frontend for the ACV graduation project.
Talks to your existing Node.js/Express/Prisma/PostgreSQL backend over REST + multipart uploads.

## 1. Place it next to your backend

```
projects/
├── acv-backend/     <- your existing Express + Prisma API
└── acv-frontend/    <- this project
```

## 2. Install & configure

```bash
cd acv-frontend
npm install
cp .env.example .env
```

`.env`:
```
VITE_API_BASE_URL=http://localhost:5000/api
```

Change the port/path if your backend differs.

## 3. Run both servers (two VS Code terminals)

**Terminal 1 — backend**
```bash
cd acv-backend
npm run dev
```

**Terminal 2 — frontend**
```bash
cd acv-frontend
npm run dev
```

Frontend runs at `http://localhost:5173`. Backend at `http://localhost:5000`.

## 4. CORS

Your Express backend needs to allow the Vite origin:

```ts
import cors from 'cors'
app.use(cors({ origin: 'http://localhost:5173', credentials: true }))
```

Also serve the local uploads folder statically so files/avatars render in the browser:
```ts
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')))
```

**Avoiding CORS entirely (recommended for local dev):** `vite.config.ts` already proxies
`/api` and `/uploads` to `http://localhost:5000`. If you'd rather use the proxy, set:
```
VITE_API_BASE_URL=/api
```
and requests never leave `localhost:5173` from the browser's point of view — no CORS headers needed at all.

## 5. Expected backend endpoints

This frontend calls the following routes. Adjust `src/api/services/*.ts` if your route names differ.

| Method | Path | Purpose |
|---|---|---|
| POST | /auth/login | Login, returns `{ token, user }` |
| POST | /auth/register | Register, returns `{ token, user }` |
| GET | /auth/me | Current user |
| GET | /courses | Courses the user belongs to |
| POST | /courses | Create a course |
| POST | /courses/join | Join by invite code |
| GET | /courses/:id/members | Membership list |
| GET | /courses/:id/categories/tree | Nested category tree |
| GET | /courses/:id/categories | Flat category list |
| POST | /courses/:id/categories | Create category |
| PATCH | /categories/:id | Rename / move category |
| DELETE | /categories/:id | Delete category |
| GET | /files?courseId=&categoryId= | List files |
| POST | /files | Upload new file (multipart) — creates V1 |
| POST | /files/:id/versions | Upload new version (multipart) — V2, V3... |
| GET | /files/:id/versions | Version history |
| GET | /files/:id/download | Download current version (blob) |
| GET | /files/:id/versions/:versionId/download | Download specific version (blob) |
| DELETE | /files/:id | Delete file + all versions |

## 6. Verifying end-to-end

1. Start both servers.
2. Visit `http://localhost:5173/register`, create an account.
3. Create a course → you land on the Category Explorer.
4. Add a top-level category, then a subcategory.
5. Upload a PDF into a category — confirm it lands in `acv-backend/uploads/...` on disk and appears in the table as `V1`.
6. Use "Upload new version" on that file — confirm the changelog is required and the badge becomes `V2`.
7. Open "Version history" — confirm both versions list with correct uploader/size/date, and each downloads correctly.

## 7. Project structure

```
src/
├── api/
│   ├── client.ts              # Axios instance + interceptors (JWT, 401 handling)
│   └── services/               # courseService, categoryService, fileService, authService
├── components/
│   ├── common/                 # Button, Input/TextArea/Select, Modal, Badge, Spinner, EmptyState
│   ├── layout/                 # Sidebar, Header, CourseSwitcher, MainLayout
│   ├── courses/                # CourseDashboard, CourseCard, CreateJoinCourseModal
│   ├── categories/             # CategoryTree, CategoryNode (recursive), CategoryFormModal
│   └── files/                  # FileTable, FileTypeBadge, VersionBadge, FileUploadModal, VersionHistoryModal
├── pages/                       # Route-level screens
├── routes/                      # ProtectedRoute
├── store/                       # Zustand global store (auth session + active course/category)
├── types/                       # Domain types mirroring the Prisma schema
└── lib/utils.ts                 # formatBytes, formatDate, cn, getFileUrl, etc.
```

State management uses **Zustand** (a single lightweight store) rather than Redux — enough for
auth session + active course/category selection without boilerplate. Server data (courses,
categories, files) is fetched per-view with local component state, so it's always fresh from
Postgres rather than duplicated in global state.

## 8. Build for production

```bash
npm run build   # outputs to dist/
npm run preview # serve the production build locally
```
