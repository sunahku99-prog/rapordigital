# Rapor Digital – Quick Reference Card

## 🚀 Local Development (5 minutes)
```bash
npm install
npm run seed
npm run dev
# Visit http://localhost:3000
```

## 🧪 Testing
```bash
npm test              # Node.js E2E tests
bash e2e.sh          # Curl/bash tests
```

## 👤 Create Admin User
```bash
npx ts-node -e "
import bcrypt from 'bcryptjs'
import { prisma } from './src/lib/prisma'
(async () => {
  const hash = await bcrypt.hash('admin123', 10)
  await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: { email: 'admin@example.com', name: 'Admin', password: hash, role: 'ADMIN' }
  })
  await prisma.\$disconnect()
})()
"
```
**Login:** admin@example.com / admin123

## 📦 API Endpoints (All Working)

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/health` | Check DB connection |
| GET/POST | `/api/admin/settings` | List/create settings |
| GET/PUT/DELETE | `/api/admin/settings/{key}` | Get/update/delete setting |
| POST | `/api/admin/students/import` | Import students (JSON/Excel) |
| GET | `/api/admin/students/export` | Export students (XLSX) |
| GET | `/api/admin/classes` | List classes |
| GET | `/api/admin/subjects/list` | List subjects |
| POST | `/api/admin/grades/import` | Import grades (upsert) |
| GET | `/api/templates/nilai-harian` | Download grades template |
| GET | `/api/templates/rapor` | Download report card template |
| GET | `/api/templates/siswa` | Download student template |
| GET | `/api/admin/leger/export` | Export class leger (XLSX) |

## 🔐 Login with NISN (Student)
Need a student record first:
```bash
curl -X POST http://localhost:3000/api/admin/students/import \
  -H 'content-type: application/json' \
  -d '{"rows":[{"NISN":"123456","NAMA SISWA":"Budi","KELAS":"VII"}]}'
```
Then create a User linked to the student (manual SQL or API).

## 📚 Example: Import Students
```bash
curl -X POST http://localhost:3000/api/admin/students/import \
  -H 'content-type: application/json' \
  -d '{
    "rows": [
      {
        "NISN": "0123456789",
        "NAMA SISWA": "Budi Santoso",
        "KELAS": "VII-A",
        "NAMA ORANG TUA": "Bapak Budi"
      }
    ]
  }'
```

## 📊 Example: Import Grades
```bash
curl -X POST http://localhost:3000/api/admin/grades/import \
  -H 'content-type: application/json' \
  -d '{
    "rows": [{
      "NISN": "0123456789",
      "SUBJECT CODE": "MATH",
      "H1": 85, "H2": 88,
      "NILAI HARIAN DAN TUGAS": 85,
      "NILAI STS": 88,
      "NILAI SAS": 90
    }],
    "subjectCode": "MATH",
    "academicYear": "2025/2026",
    "semester": 1,
    "className": "VII-A"
  }'
```

## ⚙️ Grading Weights (Default)
```json
{
  "harian": 0.20,      // Daily grades
  "tugas": 0.20,       // Assignments
  "uts": 0.30,         // Mid-semester test
  "uas": 0.30          // End-of-semester test
}
```
Customize per year/semester/class/subject via `/api/admin/settings`

## 🌐 Deploy to Vercel (10 minutes)

1. **Neon Setup**
   - Create project at neon.tech
   - Copy **pooled** connection string (ends with `-pooler`)

2. **GitHub Secret**
   - Settings → Secrets → Add `DATABASE_URL` = pooled URL

3. **Vercel Setup**
   - Connect GitHub repo at vercel.com
   - Add environment variables:
     - `DATABASE_URL` = Neon pooled URL
     - `NEXTAUTH_SECRET` = `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
     - `NEXTAUTH_URL` = `https://your-domain.vercel.app`
   - Deploy

4. **Verify**
   - Check `/api/health`
   - Test admin login
   - Run migrations if needed: `npx prisma migrate deploy`

See `VERCEL_SECRETS_GUIDE.md` for full details.

## 📁 Key Files
| File | What |
|------|------|
| `README.md` | Complete setup & API guide |
| `VERCEL_SECRETS_GUIDE.md` | Step-by-step deployment |
| `PROJECT_SUMMARY.md` | Implementation overview |
| `e2e.test.js` | E2E tests (Node.js) |
| `e2e.sh` | E2E tests (bash/curl) |
| `prisma/schema.prisma` | Data models |
| `prisma/seed.ts` | Default data |

## 🎯 Typical User Flows

### Teacher: Import Grades
1. Download `/api/templates/nilai-harian`
2. Fill data (NISN, subject, scores)
3. POST to `/api/admin/grades/import`
4. System calculates nilaiRapor automatically

### Admin: Set Grading Policy
1. POST to `/api/admin/settings` with key `gradingWeights_2025_1_VII`
2. New imports use these weights

### Student: View Report
1. Login with NISN + password
2. View grades (UI to be built)
3. Export as PDF (feature ready, UI needed)

## 🆘 Troubleshooting

### "Database connection failed"
- Check `DATABASE_URL` in `.env.local`
- Ensure Neon is using **pooled** endpoint
- Test: `npx prisma db execute`

### "Login fails"
- Verify user exists in database
- Check password was hashed with bcryptjs
- Confirm `NEXTAUTH_SECRET` is set

### "Migrations don't auto-run"
- Check GitHub Actions logs
- Verify `DATABASE_URL` secret is set in GitHub
- Manual: `npx prisma migrate deploy`

### "Vercel build fails"
- Check build logs in Vercel dashboard
- Ensure `DATABASE_URL` and `NEXTAUTH_SECRET` are set
- Try: `npm run build` locally

## 📞 Quick Links
- **Neon:** https://neon.tech
- **Vercel:** https://vercel.com
- **Prisma:** https://prisma.io
- **NextAuth:** https://next-auth.js.org
- **Next.js:** https://nextjs.org

---

**Version:** 1.0  
**Status:** Production-ready  
**Updated:** December 19, 2025
