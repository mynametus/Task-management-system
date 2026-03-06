# Task Management System

Full-stack base project: **NestJS** (backend) + **Next.js** (frontend), với PostgreSQL, Prisma, JWT auth và TanStack Query. Monorepo dùng npm workspaces, build frontend deploy lên Vercel.

## Stack

- **Backend:** NestJS, Prisma, PostgreSQL, JWT (Passport), class-validator
- **Frontend:** Next.js 15 (App Router), TanStack React Query, Tailwind CSS

## Cấu trúc monorepo

```
/
├── package.json       # root workspaces (app, src)
├── vercel.json        # Vercel build từ thư mục app
├── app/               # Next.js frontend
└── src/               # NestJS backend
```

## Quick start

### 1. PostgreSQL

Cần PostgreSQL đang chạy và tạo database (ví dụ `task_management`).

### 2. Cài đặt và chạy (một lệnh từ root)

```bash
# Từ thư mục gốc repo
cp src/.env.example src/.env
# Sửa src/.env: DATABASE_URL, JWT_SECRET

npm install
cd src && npx prisma migrate dev --name init && cd ..
npm run dev
```

- Frontend: http://localhost:3000  
- Backend API: http://localhost:4000  

Next.js rewrite `/api/*` → backend (mặc định `http://localhost:4000`).

### Chạy riêng từng phần

```bash
npm run dev:app   # Chỉ frontend (app)
npm run dev:src   # Chỉ backend (src)
```

### Build

```bash
npm run build      # Build frontend (dùng cho Vercel)
npm run build:src  # Build backend
```

## Deploy lên Vercel

1. Đẩy repo lên GitHub và import project vào [Vercel](https://vercel.com).
2. **Root Directory** đã cấu hình trong `vercel.json` là `app` — Vercel sẽ build Next.js từ thư mục này.
3. Thêm **Environment Variables** trong Vercel:
   - `API_URL`: URL backend khi deploy (ví dụ `https://your-backend.up.railway.app`).  
   Nếu không set, mặc định là `http://localhost:4000` (chỉ đúng khi chạy local).
4. Backend cần deploy riêng (Railway, Render, Fly.io, …), sau đó điền `API_URL` trỏ tới backend đó.

## API

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/auth/register` | No | Register (email, password, name?) |
| POST | `/auth/login` | No | Login (email, password) |
| POST | `/auth/me` | JWT | Current user |
| GET | `/tasks` | JWT | List tasks (?status=&search=) |
| GET | `/tasks/:id` | JWT | Get task |
| POST | `/tasks` | JWT | Create task |
| PATCH | `/tasks/:id` | JWT | Update task |
| DELETE | `/tasks/:id` | JWT | Delete task |

## Scripts

**Backend (src/)**

- `npm run start:dev -w src` – dev server
- `npm run prisma:studio -w src` – Prisma Studio
- `npm run prisma:migrate -w src` – run migrations

**Frontend (app/)**

- `npm run dev -w app` – dev server
- `npm run build -w app` – production build
