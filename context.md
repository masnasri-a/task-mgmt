# 🧭 PROJECT CONTEXT — Task Management Platform (ClickUp-like, Role-based)

## 🎯 OVERVIEW

Proyek ini adalah sistem **manajemen tugas & proyek kolaboratif** seperti **ClickUp** dan **Linear**, tetapi dengan fitur yang lebih ringan dan dapat di-*self-host*.
Tujuannya adalah memberikan tool **project & task management** yang cepat, modular, dan bisa dikembangkan secara lokal tanpa ketergantungan pada AI, integrasi eksternal, atau automation yang rumit.

Fitur utama:

* Multi-organization (bisa ada banyak workspace)
* Role-based access (Super Admin, Org Admin, Member, Viewer)
* Dashboard user biasa & dashboard superadmin terpisah
* Task management dengan status Kanban
* Commenting, activity log, dan role protection
* Teknologi full modern: **FastAPI + PostgreSQL + Redis + Next.js 15 + TailwindCSS**

---

## 🧩 MONOREPO STRUCTURE

```
task-management/
├── backend/                     # FastAPI App
│   ├── app/
│   │   ├── api/v1/              # REST endpoints
│   │   │   ├── auth.py
│   │   │   ├── users.py
│   │   │   ├── projects.py
│   │   │   ├── tasks.py
│   │   │   └── comments.py
│   │   ├── core/                # Core utilities (config, db, redis, JWT)
│   │   │   ├── config.py
│   │   │   ├── database.py
│   │   │   ├── redis_cache.py
│   │   │   ├── security.py
│   │   │   └── dependencies.py
│   │   ├── models/              # SQLAlchemy ORM models
│   │   │   ├── user.py
│   │   │   ├── organization.py
│   │   │   ├── project.py
│   │   │   ├── task.py
│   │   │   └── comment.py
│   │   ├── schemas/             # Pydantic models (request/response)
│   │   ├── services/            # Business logic layer
│   │   └── main.py              # FastAPI entry point
│   ├── tests/
│   ├── alembic/                 # Database migration
│   ├── requirements.txt
│   └── Dockerfile
│
├── frontend/                    # Next.js 15 App
│   ├── app/
│   │   ├── (auth)/login/page.tsx
│   │   ├── dashboard/page.tsx
│   │   ├── admin/
│   │   │   ├── page.tsx
│   │   │   ├── users/page.tsx
│   │   │   ├── orgs/page.tsx
│   │   │   └── logs/page.tsx
│   │   ├── projects/[id]/page.tsx
│   │   ├── tasks/[id]/page.tsx
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── sidebar/
│   │   │   ├── Sidebar.tsx
│   │   │   └── SidebarItem.tsx
│   │   ├── topbar/Topbar.tsx
│   │   ├── task/
│   │   │   ├── TaskBoard.tsx
│   │   │   ├── TaskCard.tsx
│   │   │   └── TaskModal.tsx
│   │   ├── project/
│   │   │   ├── ProjectList.tsx
│   │   │   └── ProjectCard.tsx
│   │   ├── admin/
│   │   │   ├── UserTable.tsx
│   │   │   ├── OrgTable.tsx
│   │   │   ├── ActivityLogTable.tsx
│   │   │   └── AdminStats.tsx
│   │   └── ui/
│   │       ├── Button.tsx
│   │       ├── Input.tsx
│   │       ├── Avatar.tsx
│   │       └── Modal.tsx
│   ├── lib/
│   │   ├── api.ts                # Axios instance
│   │   ├── auth.ts               # Token decode & redirect helper
│   │   └── store.ts              # Zustand store
│   ├── tailwind.config.ts
│   ├── next.config.mjs
│   ├── package.json
│   └── Dockerfile
│
└── docker-compose.yml
```

---

## ⚙️ TECH STACK

### 🧱 Backend

* **FastAPI** for REST APIs
* **PostgreSQL 15** for relational storage
* **Redis 7** for caching & session store
* **SQLAlchemy + Alembic** for ORM and migrations
* **Pydantic** for schema validation
* **JWT Auth** (access + refresh tokens)
* **Docker Compose** for environment orchestration
* **Uvicorn** as ASGI server

### 🖥️ Frontend

* **Next.js 15** (App Router)
* **React 19** + **TailwindCSS**
* **Zustand** for global state management
* **React Query (Tanstack)** for API caching
* **Axios** for HTTP client
* **Shadcn/UI** components (optional enhancement)

---

## 🔐 AUTHENTICATION & ROLE MANAGEMENT

### Roles

| Role          | Deskripsi                                      |
| ------------- | ---------------------------------------------- |
| `super_admin` | Mengelola seluruh organisasi, user, dan logs   |
| `org_admin`   | Mengelola user & project dalam satu organisasi |
| `member`      | Mengelola task & project yang dimiliki         |
| `viewer`      | Hanya bisa melihat project & task              |

### JWT Payload Example

```json
{
  "sub": "123",
  "email": "admin@example.com",
  "role": "super_admin",
  "exp": 1736045110
}
```

### Login Flow

1. User login → backend validasi kredensial
2. Jika sukses → backend kirim `access_token` dengan `role`
3. Frontend decode token:

   * Jika `role == super_admin` → redirect ke `/admin`
   * Selain itu → redirect ke `/dashboard`

---

## 🧱 DATABASE STRUCTURE

### `users`

| Field         | Type                                         |
| ------------- | -------------------------------------------- |
| id            | int                                          |
| name          | varchar                                      |
| email         | varchar                                      |
| password_hash | varchar                                      |
| role          | enum(super_admin, org_admin, member, viewer) |
| created_at    | timestamp                                    |

### `organizations`

| Field      | Type      |
| ---------- | --------- |
| id         | int       |
| name       | varchar   |
| owner_id   | int       |
| is_active  | boolean   |
| created_at | timestamp |

### `projects`

| Field       | Type      |
| ----------- | --------- |
| id          | int       |
| org_id      | int       |
| name        | varchar   |
| description | text      |
| created_at  | timestamp |

### `tasks`

| Field       | Type                                  |
| ----------- | ------------------------------------- |
| id          | int                                   |
| project_id  | int                                   |
| title       | varchar                               |
| description | text                                  |
| status      | enum(todo, in_progress, review, done) |
| priority    | enum(low, medium, high)               |
| due_date    | date                                  |
| assignee_id | int                                   |
| created_by  | int                                   |
| created_at  | timestamp                             |

### `comments`

| Field      | Type      |
| ---------- | --------- |
| id         | int       |
| task_id    | int       |
| user_id    | int       |
| message    | text      |
| created_at | timestamp |

### `audit_logs`

| Field       | Type      |
| ----------- | --------- |
| id          | int       |
| user_id     | int       |
| action      | varchar   |
| target_type | varchar   |
| target_id   | int       |
| metadata    | jsonb     |
| timestamp   | timestamp |

---

## 🧠 REDIS USE CASES

| Use Case                    | Key Example           | Deskripsi                       |
| --------------------------- | --------------------- | ------------------------------- |
| Cache task list per project | `tasks:project:42`    | Cegah query berat ke DB         |
| Session store               | `session:{token}`     | Validasi JWT aktif              |
| Role cache                  | `user:role:{user_id}` | Validasi cepat tanpa DB         |
| Recent activity cache       | `audit:recent`        | Simpan aktivitas terakhir admin |

---

## 🖌️ UI / UX DESIGN SYSTEM

### 🎨 Color Palette (ProTasks-like)

| Name               | Hex       | Use                      |
| ------------------ | --------- | ------------------------ |
| **Primary Blue**   | `#377DFF` | Main buttons, highlights |
| **Background**     | `#F8FAFC` | Dashboard background     |
| **Sidebar**        | `#FFFFFF` | Sidebar panel            |
| **Text Primary**   | `#1E293B` | Headers                  |
| **Text Secondary** | `#64748B` | Descriptions             |
| **Border**         | `#E2E8F0` | Dividers                 |
| **Accent Green**   | `#10B981` | Done status              |
| **Accent Yellow**  | `#FACC15` | In Progress              |
| **Accent Red**     | `#F43F5E` | Review / Error           |
| **Accent Gray**    | `#CBD5E1` | Todo                     |

### 🧩 Layout Overview

* **Sidebar**: menu navigasi (Dashboard, Projects, Tasks, Settings)
* **Topbar**: search bar, avatar, "+ Create Task" button
* **Main content**: kanban board atau list view
* **Admin panel**: tabel user, tabel org, log aktivitas

### 🧱 Tailwind Config Snippet

```ts
extend: {
  colors: {
    primary: '#377DFF',
    background: '#F8FAFC',
    sidebar: '#FFFFFF',
    text: {
      primary: '#1E293B',
      secondary: '#64748B',
    },
    border: '#E2E8F0',
    status: {
      todo: '#CBD5E1',
      inprogress: '#FACC15',
      review: '#F43F5E',
      done: '#10B981',
    },
  },
  borderRadius: {
    xl: '1rem',
  },
  boxShadow: {
    card: '0 4px 10px rgba(0,0,0,0.05)',
  },
}
```

---

## ⚙️ ADMIN PANEL STRUCTURE

### `/admin` Dashboard

Fitur:

* **User Management**

  * View semua user
  * Ganti role user
  * Nonaktifkan user
* **Organization Management**

  * Tambah / hapus organisasi
  * Assign owner
* **Activity Log**

  * Lihat semua aksi sistem
* **System Stats**

  * Jumlah project, task, user aktif

Komponen:

```
/admin
 ├── page.tsx                 # Dashboard summary
 ├── users/page.tsx           # User management
 ├── orgs/page.tsx            # Organization management
 ├── logs/page.tsx            # Audit logs
 ├── components/
 │   ├── UserTable.tsx
 │   ├── OrgTable.tsx
 │   ├── ActivityLogTable.tsx
 │   └── AdminStats.tsx
```

---

## 🧠 ROLE-BASED ACCESS (Frontend)

### `lib/auth.ts`

```ts
export function getRoleFromToken(token: string): string | null {
  try {
    const decoded = jwtDecode<{ role: string }>(token)
    return decoded.role
  } catch {
    return null
  }
}
```

### Route Protection Example

```tsx
"use client"
import { useRouter } from "next/navigation"
import { useEffect } from "react"
import { getRoleFromToken } from "@/lib/auth"

export default function AdminLayout({ children }) {
  const router = useRouter()
  useEffect(() => {
    const token = localStorage.getItem("access_token")
    const role = token ? getRoleFromToken(token) : null
    if (role !== "super_admin") router.push("/dashboard")
  }, [router])
  return <>{children}</>
}
```

---

## 🐳 DOCKER COMPOSE CONFIG

```yaml
version: "3.9"

services:
  backend:
    build: ./backend
    ports: ["8000:8000"]
    env_file: ./backend/.env
    depends_on: [db, redis]

  frontend:
    build: ./frontend
    ports: ["3000:3000"]
    env_file: ./frontend/.env
    depends_on: [backend]

  db:
    image: postgres:15
    environment:
      POSTGRES_USER: admin
      POSTGRES_PASSWORD: secret
      POSTGRES_DB: taskdb
    volumes:
      - pgdata:/var/lib/postgresql/data
    ports: ["5432:5432"]

  redis:
    image: redis:7
    ports: ["6379:6379"]

volumes:
  pgdata:
```

---

## 🚀 DEVELOPMENT GOALS (untuk Claude Sonnet 4)

Claude harus bisa membantu:

1. **Membangun backend FastAPI**

   * Endpoint CRUD `/projects`, `/tasks`, `/comments`
   * Role decorator untuk super_admin & org_admin
   * Redis caching
   * JWT auth secure

2. **Membangun frontend Next.js 15**

   * Login dengan redirect by role
   * Dashboard (kanban board)
   * Admin panel dengan tabel user/org/logs
   * Responsive & modern UI (TailwindCSS)

3. **DevOps**

   * Docker Compose build & run
   * .env setup
   * CI-ready structure (lint/test/build)

---

### 🔮 Prompt pembuka untuk Claude:

> “Gunakan konteks berikut untuk bantu saya *vibe coding* proyek **Task Management Platform** berbasis FastAPI (Python) dan Next.js 15 (TypeScript). Fokus ke implementasi nyata — sistem role-based (superadmin redirect), UI mirip ProTasks, dan backend DDD dengan PostgreSQL + Redis.
>
> Tolong bantu saya menulis struktur kode, endpoint, dan komponen UI secara bertahap dan production-ready.”
