# The Shore

Aplikasi web sederhana untuk mengirim pesan anonim ke "pantai" dan membaca pesan dari pengguna lain secara acak. Dibangun sebagai proyek pembelajaran bertahap dari CSS dasar hingga full-stack (React + Vite + NestJS + Prisma).

## Moderasi

Moderasi menggunakan [OpenAI Moderation Model](https://developers.openai.com/api/reference/resources/moderations/methods/create) dan pemeriksaan manual berkala melalui Admin Dashboard.

## Struktur & Cara Menjalankan

- `fe/` — Frontend (React 19, Vite 8, Tailwind CSS v4, Vitest)
- `be/` — Backend (NestJS, Prisma, PostgreSQL/Docker)

```bash
# Frontend
cd fe
bun install
bun run dev      # development server
bun run test     # jalankan unit test (Vitest)
bun run lint     # jalankan linter (oxlint)
bun run build    # production build
bun run preview  # preview production build
```

---

## Progress Mingguan

### Week 2

![Week 2 Progress](./docs/week2.png)

### Week 3

![Week 3 Progress](./docs/week3.png)

### Week 4 — Tailwind CSS

Kenapa menggunakan Tailwind? Karena lebih menyukai pendekatan Tailwind yang simpel dibandingkan Bootstrap yang terlalu banyak komponen bawaan.

#### Form

![Week 4 Progress](./docs/w4-form.png)

#### Admin

![Week 4 Admin Desktop](./docs/w4-admin-desktop.png)

![Week 4 Admin Mobile](./docs/w4-admin-mobile-landscape.png)

### Week 7 — External API

![Week 7 External API](./docs/external.png)

### Tugas 9 — REST API & Frontend Integration

![Tugas 9 - GET](./docs/t9-GET.png)

![Tugas 9 - POST](./docs/t9-POST.png)

![Tugas 9 - PATCH](./docs/t9-patch.png)

![Tugas 9 - DELETE](./docs/t9-delete.png)

![Tugas 9 - Dashboard](./docs/t9-dashboard.png)

![Tugas 9 - Reject](./docs/t9-reject.png)

![Tugas 9 - Lint FE](./docs/t9-lint-fe.png)

![Tugas 9 - Build FE](./docs/t9-build-fe.png)

### Tugas 10 — CRUD

![Tugas 10 - CRUD](./docs/t10-CRUD.png)

### Tugas 11 — Authentication & Authorization

![Tugas 11 - Login](./docs/t11-login.png)

![Tugas 11 - No Token (401)](./docs/t11-notoken.png)

![Tugas 11 - Auth Me](./docs/t11-auth-me.png)

![Tugas 11 - Stats With Auth](./docs/t11-stats-with-auth.png)

![Tugas 11 - Table Users](./docs/t11-table-users.png)

---

### Tugas 12 — Testing & Optimisasi Performa Frontend

#### 1. Kontrak 3 Fungsi Pure JS (`fe/src/utils/messageUtils.js`)

Ada 3 fungsi, validateMessage, filterMessage, dan paginateItems

![Tugas 12 - Vitest](./docs/t12-vitest.png)

#### 3. Audit Performa Sebelum Optimisasi (Chrome DevTools Lighthouse)

![Tugas 12 - Lighthouse Score Before](./docs/t12-lighthouse-score.png)

![Tugas 12 - Lighthouse Diagnostic Before](./docs/t12-lighthouse-diagnostic.png)

#### 4. Perbandingan Sebelum vs Sesudah

![Tugas 12 - Lighthouse After](./docs/t12-lighthouse-diagnostic-after.png)


