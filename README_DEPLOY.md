
# Rapor Digital – Paket Fitur Tambahan & Deploy Guide

Fitur yang disertakan dalam paket ini:

- Admin: **Kebijakan Penilaian** (bobot dinamis Harian/Tugas/STS/SAS) – preset TA/Sem/Kelas/Mapel/Fase/Jenjang
- Guru: **Import nilai Excel** (UP SERT + H dinamis + STS/SAS + Narasi), **Tombol Unduh Template**
- Wali Kelas: **Input Nilai Ekstrakurikuler**
- Siswa: **Login pakai NISN**, **Cetak Rapor PDF** (header dinamis, STS/SAS, narasi)
- Admin: **Leger per Kelas (XLSX)**

## 1) Menyalin Berkas ke Proyek
Salin isi folder ini ke root proyek Anda, gabungkan dengan struktur Next.js yang sudah ada.

Path penting:
- `prisma/schema.prisma` dan `prisma/seed.ts`
- `src/lib/prisma.ts`, `src/lib/auth.ts`, `src/lib/phase.ts`
- `src/app/admin/grading-policy/page.tsx`
- `src/app/api/admin/settings/route.ts`, `src/app/api/admin/settings/[key]/route.ts`
- `src/app/api/admin/classes/route.ts`, `src/app/api/admin/subjects/list/route.ts`
- `src/app/teacher/page.tsx`, `src/app/api/templates/*`
- `src/app/api/admin/grades/import/route.ts`, `src/app/api/admin/leger/export/route.ts`
- `src/app/homeroom/sections/ExtracurricularSection.tsx`, `src/app/api/homeroom/extracurricular/score/route.ts`
- `src/app/student/page.tsx`
- `.github/workflows/deploy-migrations.yml`

## 2) Dependensi
Tambahkan (jika belum ada):

```bash
npm i xlsx bcryptjs jspdf jspdf-autotable
npm i @prisma/client
npm i -D prisma
```

Di `package.json`, tambahkan:

```json
{
  "scripts": {
    "postinstall": "prisma generate",
    "build": "prisma generate && next build"
  }
}
```

> **Prisma di Vercel** sebaiknya generate saat build, agar client sesuai dengan schema terbaru. (Referensi: Prisma Docs – Deploy to Vercel)

## 3) Neon – Database Produksi
Siapkan proyek dan connection string **pooled** (hostname berakhiran `-pooler`):

```bash
# Login & inisialisasi (opsional)
npx neonctl@latest init

# (Jika perlu) buat project/branch/db/role via Neon CLI
neonctl auth
neonctl projects create --name rapordigital
neonctl branches create --project rapordigital --name production
neonctl databases create --project rapordigital --branch production --name rapordb
neonctl roles create --project rapordigital --branch production --name app_user --password "<STRONG_PASSWORD>"

# Ambil connection string (POOLED)
neonctl connection-string production --project rapordigital --role app_user --database rapordb --output json
```

Set ENV di Vercel:

```
DATABASE_URL=postgresql://<USER>:<PASS>@ep-xxxx-pooler.<region>.aws.neon.tech/rapordb?sslmode=require&channel_binding=require
NEXTAUTH_URL=https://<domain-vercel>
NEXTAUTH_SECRET=<string-acak-kuat>
```

> Rekomendasi koneksi pada **Vercel Fluid compute**: gunakan **Postgres TCP + connection pooling** untuk performa & keandalan terbaik.

## 4) Migrasi & Seed

**Dev lokal:**
```bash
npx prisma generate
npx prisma migrate dev --name add_setting_and_grade_unique
```

**Produksi (CI GitHub Actions):**
- Tambahkan secret `DATABASE_URL` di GitHub repo.
- Workflow `.github/workflows/deploy-migrations.yml` akan menjalankan:

```bash
npx prisma migrate deploy
```

**Seed (opsional):**
```bash
TS_NODE_TRANSPILE_ONLY=1 ts-node --compiler-options '{"module":"CommonJS"}' prisma/seed.ts
```

## 5) Uji Fitur
- **Admin → /admin/grading-policy**: set bobot untuk TA/Sem/Kelas/Mapel atau Fase/Jenjang.
- **Guru → /teacher**: unduh template → isi **NISN**, **H1..Hn**, **STS/SAS**, **Harian & Tugas**, **(opsional) Nilai Rapor**, **Narasi** → upload → **Simpan**.
- **Siswa**: login pakai **NISN** + password → cetak **PDF Rapor**.
- **Admin**: unduh **Leger**: `/api/admin/leger/export?className=VII-I&academicYear=2025/2026&semester=1`.

## 6) Catatan Teknis
- **Pooled connection string** (`-pooler`) + `sslmode=require` direkomendasikan untuk lingkungan serverless Vercel.
- **SheetJS** (xlsx) menulis workbook ke **Buffer** lalu dikirim dari API route.
- **UP SERT** memakai indeks unik `@@unique([studentId, subjectId, academicYear, semester])`.

## 7) Troubleshooting
- Jika deploy Vercel error karena Prisma Client stale: pastikan `postinstall` / `build` menjalankan `prisma generate`.
- Jika koneksi timeout: verifikasi Anda memakai **pooled** endpoint (`-pooler`) dan environment menggunakan **Fluid compute**.

