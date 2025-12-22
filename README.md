# Rapor Digital – Complete Setup & Deploy Guide

Complete digital report card system built with **Next.js**, **Prisma**, **Neon PostgreSQL**, and **Vercel**.

---

## Quick Start (Local Development)

### 1. Prerequisites
- Node.js 18+
- PostgreSQL (via Neon) or local Postgres
- npm

### 2. Clone & Install
```bash
git clone <your-repo>
cd rapordigital_additions
npm install
```

### 3. Setup Environment
Create `.env.local`:
```env
DATABASE_URL=postgresql://user:password@host/dbname?channel_binding=require&sslmode=require
NEXTAUTH_SECRET=your-random-secret-here
NEXTAUTH_URL=http://localhost:3000
```

Generate a secure `NEXTAUTH_SECRET`:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 4. Database Setup
```bash
npx prisma migrate dev --name init
npm run seed
```

### 5. Run Dev Server
```bash
npm run dev
```

Visit `http://localhost:3000`

---

## API Endpoints

### Health Check
```bash
curl http://localhost:3000/api/health
```

### Settings (Grading Weights)
```bash
# List all
curl http://localhost:3000/api/admin/settings

# Get one
curl http://localhost:3000/api/admin/settings/gradingWeights_default

# Create/Update
curl -X POST http://localhost:3000/api/admin/settings \
  -H 'content-type: application/json' \
  -d '{"key":"gradingWeights_2025_1_VII","value":{"harian":0.2,"tugas":0.2,"uts":0.3,"uas":0.3}}'

# Update specific
curl -X PUT http://localhost:3000/api/admin/settings/gradingWeights_default \
  -H 'content-type: application/json' \
  -d '{"value":{"harian":0.25,"tugas":0.25,"uts":0.25,"uas":0.25}}'

# Delete
curl -X DELETE http://localhost:3000/api/admin/settings/gradingWeights_default
```

### Students
```bash
# Import students (JSON)
curl -X POST http://localhost:3000/api/admin/students/import \
  -H 'content-type: application/json' \
  -d '{
    "rows": [
      {"NISN":"0123456789","NAMA SISWA":"Budi","KELAS":"VII-A","NAMA ORANG TUA":"Bapak Budi"}
    ]
  }'

# Import students (Excel file)
curl -X POST http://localhost:3000/api/admin/students/import \
  -F "file=@./students.xlsx"

# Export students (XLSX)
curl http://localhost:3000/api/admin/students/export > students.xlsx
```

### Grades/Nilai
```bash
# Import grades (upsert)
curl -X POST http://localhost:3000/api/admin/grades/import \
  -H 'content-type: application/json' \
  -d '{
    "rows": [
      {"NISN":"0123456789","SUBJECT CODE":"MATH","H1":85,"NILAI HARIAN DAN TUGAS":82,"NILAI STS":88,"NILAI SAS":90}
    ],
    "subjectCode": "MATH",
    "academicYear": "2025/2026",
    "semester": 1,
    "className": "VII-A"
  }'
```

### Templates (Download)
```bash
# Nilai Harian (Grades)
curl http://localhost:3000/api/templates/nilai-harian > template-nilai.xlsx

# Rapor (Report Card)
curl http://localhost:3000/api/templates/rapor > template-rapor.xlsx

# Siswa (Students)
curl http://localhost:3000/api/templates/siswa > template-siswa.xlsx
```

### Leger (Report by Class)
```bash
curl "http://localhost:3000/api/admin/leger/export?className=VII-A&academicYear=2025%2F2026&semester=1" > leger.xlsx
```

### Classes
```bash
curl http://localhost:3000/api/admin/classes
```

### Subjects
```bash
curl http://localhost:3000/api/admin/subjects/list
```

---

## Database Schema

### Key Models
- **User**: Email/NISN login with password
- **Student**: NISN, name, class, parent contact
- **Teacher**: Assigned subjects/classes
- **Subject**: Subject code & name
- **Grade**: Unique per (student, subject, year, semester)
- **Extracurricular**: Co-curricular activities & scores
- **Setting**: Dynamic grading weights (JSON)
- **Enrollment**: Teacher-Subject-Class assignment

All timestamps are UTC via `@default(now())`.

---

## Authentication (NextAuth)

### Login Flow
1. User enters **Email** or **NISN**
2. NextAuth credentials provider checks:
   - If NISN: lookup Student → check User password
   - If Email: lookup User → check password
3. Returns JWT token (stored in session cookie)

### Protected Routes
- `/admin/*` - Middleware checks JWT, redirects to `/` if invalid
- `/api/admin/*` - Same protection

### Create Admin User
```bash
npx ts-node -e "
import bcrypt from 'bcryptjs'
import { prisma } from './src/lib/prisma'

(async ()=>{
  const hashed = await bcrypt.hash('admin123', 10)
  const user = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      name: 'Admin',
      password: hashed,
      role: 'ADMIN'
    }
  })
  console.log('Created:', user)
  await prisma.\$disconnect()
})()
"
```

Then login at `/` with email `admin@example.com` and password `admin123`.

---

## Deployment to Vercel & Neon

### 1. Neon Setup
Go to [neon.tech](https://neon.tech) and create a project:
- Region: Choose closest to your users
- Database: `neondb` (default)
- Get **pooled** connection string (hostname ends with `-pooler`)

Example:
```
postgresql://user:password@host-pooler.region.neon.tech/neondb?sslmode=require&channel_binding=require
```

### 2. GitHub Setup
Push your code to GitHub. Add repository secret:
- Go to **Settings → Secrets and variables → Actions**
- Add `DATABASE_URL` = your Neon pooled string

This enables the **deploy-migrations** workflow to run on every push to `main`.

### 3. Vercel Deployment
1. Connect GitHub repo at [vercel.com](https://vercel.com)
2. Under **Settings → Environment Variables**, add:
   ```
   DATABASE_URL = <neon-pooled-url>
   NEXTAUTH_SECRET = <random-secret>
   NEXTAUTH_URL = https://<your-vercel-domain>.vercel.app
   ```
3. Click **Deploy**

### 4. After Deploy
- Verify `/api/health` returns database status
- Run migrations if needed: `npx prisma migrate deploy`
- Access admin UI at `/admin/grading-policy`

---

## Performance & Reliability

### Connection Pooling (Recommended)
- Vercel uses **TCP pooling** with Neon
- Always use `-pooler` endpoint (e.g., `host-pooler.neon.tech`)
- Avoid direct connections; they may time out

### Scale-to-Zero
- Neon automatically suspends compute after inactivity
- First request after inactivity may take 5–10 seconds
- No cold-start issues on Vercel thanks to serverless scaling

### Database Optimization
- Grade table has unique index: `(studentId, subjectId, academicYear, semester)`
- Use UPSERT for imports to avoid duplicates
- Seed default grading weights on first deploy

---

## Troubleshooting

### "Database connection timeout"
- Check `DATABASE_URL` in `.env` / Vercel
- Ensure pooled endpoint is used (`-pooler`)
- Verify IP/VPC allowlist in Neon console

### "Prisma Client is out of date"
```bash
npx prisma generate
npm run build
```

### "Migration failed"
- Check GitHub Actions logs: **Actions → deploy-migrations**
- Manually run: `npx prisma migrate deploy`
- Verify `DATABASE_URL` secret is set

### "Login fails"
- Ensure user exists: check `User` table in Neon
- Verify password hash was created with bcryptjs
- Check NEXTAUTH_SECRET is consistent across dev/prod

---

## File Structure
```
prisma/
  ├─ schema.prisma       # Data models
  ├─ seed.ts             # Populate defaults
  └─ migrations/         # Auto-generated DDL

src/
  ├─ app/
  │   ├─ api/admin/*     # Protected admin endpoints
  │   ├─ api/templates/  # Download templates
  │   ├─ admin/          # Admin UI pages
  │   ├─ student/        # Student pages
  │   └─ teacher/        # Teacher pages
  ├─ lib/
  │   ├─ auth.ts         # NextAuth config
  │   ├─ prisma.ts       # Singleton client
  │   └─ phase.ts        # Helper functions
  └─ middleware.ts       # Route protection

.github/workflows/
  └─ deploy-migrations.yml  # Auto-run on push

.env.local             # Local secrets (git-ignored)
tsconfig.json          # TypeScript paths (@/*)
next.config.js         # Next.js config
```

---

## Scripts

```bash
npm run dev        # Start dev server (localhost:3000)
npm run build      # Build for production
npm run start      # Run production build
npm run seed       # Populate database defaults
npm test           # Run E2E tests (Node.js)
bash e2e.sh        # Run E2E tests (curl/bash)
```

### Running E2E Tests

**Terminal 1:** Start dev server
```bash
npm run dev
```

**Terminal 2:** Run tests (Node.js)
```bash
npm test
```

Or with curl/bash (requires `bash` & `curl`):
```bash
bash e2e.sh
```

Both test all endpoints: health, settings, students, grades, templates, leger, etc.

---

## Next Steps
- [ ] Create sample student/grade data
- [ ] Test import/export workflows
- [ ] Configure Vercel environment variables
- [ ] Deploy to production
- [ ] Add custom branding/styling
- [ ] Implement PDF export for report cards

---

**Questions?** Check the [Neon docs](https://neon.com/docs) or [Next.js docs](https://nextjs.org/docs).
