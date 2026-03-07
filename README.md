# Task Management System

Full-stack task management: **Next.js** (frontend + API trong một app). PostgreSQL, Prisma, JWT. Deploy một project trên Vercel (app + DB).

## Stack

| Layer    | Tech |
|----------|------|
| API      | Next.js Route Handlers (`app/api/`) — Prisma, JWT (jose), bcrypt, Zod |
| Frontend | Next.js 15 (App Router), SWR, Zustand, Axios, Tailwind CSS |

## Cấu trúc repo

```
/
├── package.json   # root workspaces (app), scripts dev/build/start
├── vercel.json    # rootDirectory: "app"
└── app/           # Next.js (frontend + API)
    ├── app/           # App Router + api/ (auth, projects, tasks)
    ├── components/
    │   ├── layout/    # AppHeader, AppSidebar
    │   ├── projects/  # ProjectCard
    │   ├── tasks/     # TaskCard, TaskList, CreateTaskModal, TaskDetailModal, CreateTaskForm
    │   └── ui/        # Button, Input, Card, Badge, StatusBadge, UserAvatar
    ├── lib/
    │   ├── server/    # db, auth-api, project-access, task-access (chỉ dùng trong API)
    │   ├── api-client.ts, auth-store.ts, auth-context.tsx, utils.ts
    │   └── services/  # auth, projects, tasks
    ├── types/         # User, Project, Task, CreateTaskInput, …
    └── prisma/        # schema, migrations, seed
```

## Quick start

### 1. PostgreSQL

Cần PostgreSQL đang chạy. Tạo database (ví dụ `task_management`).

### 2. Biến môi trường

```bash
cp app/.env.example app/.env.local
```

Sửa `app/.env.local`: `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN` (tùy chọn).

### 3. Cài đặt, migrate, seed

```bash
npm install
cd app && npx prisma migrate dev --name init && npx prisma db seed && cd ..
```

### 4. Chạy dev

```bash
npm run dev
```

- Ứng dụng: http://localhost:3000 — API tại `/api/*` (auth, projects, tasks).

### Seed data (sau lần đầu)

| Email               | Password   | Role   |
|---------------------|------------|--------|
| admin@example.com   | admin123   | ADMIN  |
| manager@example.com | manager123 | MANAGER|
| member1@example.com | member123  | MEMBER |
| member2@example.com| member123  | MEMBER |

2 project mẫu (Website Redesign, Mobile App) và 6 task. Chạy lại seed: `npm run prisma:seed -w app` hoặc `cd app && npx prisma db seed`.

---

## Scripts (từ root)

| Script | Mô tả |
|--------|--------|
| `npm run dev`   | Chạy Next.js (app) |
| `npm run build` | Build (dùng cho Vercel) |
| `npm run start` | Chạy production (sau build) |

### Trong `app/` (hoặc `-w app`)

| Script | Mô tả |
|--------|--------|
| `npm run prisma:generate -w app`   | Generate Prisma Client |
| `npm run prisma:migrate -w app`   | Migrate dev |
| `npm run prisma:migrate:deploy -w app` | Migrate production |
| `npm run prisma:seed -w app`      | Chạy seed |
| `npm run prisma:studio -w app`    | Mở Prisma Studio |

---

## API

Base URL: `/api` (cùng origin với app).

### Auth

| Method | Path | Auth | Mô tả |
|--------|------|------|--------|
| POST | `/auth/register` | — | Đăng ký (email, password, name?) |
| POST | `/auth/login`    | — | Đăng nhập → trả về `access_token` |
| GET  | `/auth/profile`  | JWT | User hiện tại (userId, email, role) |

### Projects

| Method | Path | Auth | Mô tả |
|--------|------|------|--------|
| POST   | `/projects`     | JWT | Tạo project |
| GET    | `/projects`     | JWT | Danh sách (role-based) |
| GET    | `/projects/:id` | JWT | Chi tiết + members |
| PATCH  | `/projects/:id` | JWT | Cập nhật (owner/manager) |
| DELETE | `/projects/:id` | JWT | Xóa (owner) |
| POST   | `/projects/:id/members`        | JWT | Thêm member |
| DELETE | `/projects/:id/members/:userId` | JWT | Xóa member |

### Tasks

| Method | Path | Auth | Mô tả |
|--------|------|------|--------|
| POST   | `/tasks`     | JWT | Tạo task (projectId, assigneeId?, status, priority, …) |
| GET    | `/tasks`     | JWT | Danh sách; query: `projectId`, `assigneeId`, `status` |
| GET    | `/tasks/:id` | JWT | Chi tiết task |
| PATCH  | `/tasks/:id` | JWT | Cập nhật |
| DELETE | `/tasks/:id` | JWT | Xóa |

Trạng thái task: `TODO` | `IN_PROGRESS` | `REVIEW` | `DONE`.

---

## Frontend (app)

### Routes

- `/` — redirect/login
- `/login`, `/register` — Auth
- `/dashboard` — Tổng quan (stats, recent tasks)
- `/dashboard/projects` — Danh sách project
- `/dashboard/projects/new` — Tạo project
- `/dashboard/projects/[id]` — Kanban (4 cột: TODO, IN_PROGRESS, REVIEW, DONE)
- `/dashboard/board` — Board chung
- `/dashboard/settings` — Cài đặt

### Gọi API

- Axios: `lib/api-client.ts` (Bearer từ Zustand).
- Auth: `lib/auth-store.ts` (token, user, persist).
- Data: SWR + `lib/services/` (auth, projects, tasks).

---

## Deploy trên Vercel

1. Import repo vào [Vercel](https://vercel.com). Khi tạo project, chọn **Root Directory** = `app` (trong bước cấu hình import).
2. Thêm **Environment Variables**:
   - `DATABASE_URL` — PostgreSQL (Vercel Postgres, Neon, Supabase, Railway, …)
   - `JWT_SECRET` — secret đủ mạnh cho JWT
   - `JWT_EXPIRES_IN` — (tùy chọn) mặc định `7d`
3. Build: mặc định `prisma generate && next build`. Nếu cần migrate production khi deploy: đặt Build Command là `prisma migrate deploy && prisma generate && next build`.
4. Seed: chạy một lần với `DATABASE_URL` production: `cd app && npx prisma db seed`.

Một domain, một deploy: frontend và API cùng origin.

---

## Yêu cầu

- Node.js >= 18
- PostgreSQL
