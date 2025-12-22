# Vercel Deployment & Secrets Guide

Complete checklist for deploying **Rapor Digital** to Vercel with Neon database and secure secrets.

---

## Step 1: Prepare Neon Database

### 1a. Create Neon Project
1. Go to [neon.tech](https://neon.tech)
2. Sign up or login
3. Create new project (choose region closest to your users)
4. Copy the **pooled** connection string (ends with `-pooler`)

Example format:
```
postgresql://user:password@ep-xxxx-pooler.region.neon.tech/neondb?sslmode=require&channel_binding=require
```

### 1b. Generate NEXTAUTH_SECRET
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Copy the output (keep it safe!).

---

## Step 2: GitHub Setup (For Auto Migrations)

### 2a. Add Repository Secret
1. Go to your GitHub repo → **Settings → Secrets and variables → Actions**
2. Click **New repository secret**
3. Name: `DATABASE_URL`
4. Value: Your Neon pooled connection string
5. Click **Add secret**

This enables the workflow `.github/workflows/deploy-migrations.yml` to automatically run migrations on every push to `main`.

---

## Step 3: Vercel Deployment

### 3a. Connect GitHub
1. Go to [vercel.com](https://vercel.com)
2. Click **Add New → Project**
3. Select your GitHub repository
4. Click **Import**

### 3b. Configure Environment Variables
Before clicking **Deploy**, add these environment variables:

| Key | Value | Notes |
|-----|-------|-------|
| `DATABASE_URL` | Your Neon pooled URL | From Step 1a |
| `NEXTAUTH_SECRET` | Your generated secret | From Step 1b |
| `NEXTAUTH_URL` | `https://<your-domain>.vercel.app` | Replace `<your-domain>` |

**How to add them:**
1. Scroll down to **Environment Variables**
2. Click **Add**
3. Enter each key and value
4. Click **Deploy**

### 3c. Wait for Deployment
- Vercel will build and deploy your app
- Check **Deployments** tab for status
- Takes 2–5 minutes

---

## Step 4: Verify Deployment

### 4a. Test Health Endpoint
Visit: `https://your-vercel-domain.vercel.app/api/health`

Should return:
```json
{
  "status": "✓ Connected to Neon database",
  "counts": { "users": 0, "subjects": 8, "settings": 7 }
}
```

### 4b. Run Migrations (if needed)
If migrations haven't auto-run, manually trigger via GitHub Actions:
1. Go to your repo → **Actions**
2. Select **Deploy migrations** workflow
3. Click **Run workflow → main**

Or use Vercel CLI:
```bash
vercel env pull        # Download env vars
npx prisma migrate deploy
```

### 4c. Test Admin Login
1. Visit `https://your-vercel-domain.vercel.app/`
2. Create an admin user (see README.md for details)
3. Login with email + password
4. Visit `/admin/grading-policy` to verify middleware works

---

## Step 5: Environment Variables Reference

### `.env.local` (Local Development)
```env
DATABASE_URL=postgresql://user:pass@host-pooler.region.neon.tech/neondb?sslmode=require&channel_binding=require
NEXTAUTH_SECRET=your-secret-here
NEXTAUTH_URL=http://localhost:3000
```

### Vercel (Production)
Set via Vercel dashboard:
- `DATABASE_URL` = Neon pooled URL
- `NEXTAUTH_SECRET` = Secure random (use `openssl rand -hex 32` or Node.js method)
- `NEXTAUTH_URL` = `https://your-domain.vercel.app`

### GitHub Actions (Auto Migrations)
Set via GitHub repo secrets:
- `DATABASE_URL` = Neon pooled URL (same as Vercel)

---

## Security Best Practices

### ✅ DO
- Use **pooled endpoints** (hostname ends with `-pooler`)
- Rotate `NEXTAUTH_SECRET` every 6–12 months
- Use strong database passwords (Neon generates them)
- Enable **SSL** in Neon (default on)
- Keep `.env.local` in `.gitignore` (already configured)

### ❌ DON'T
- Commit `.env.local` to Git
- Share `NEXTAUTH_SECRET` or `DATABASE_URL` publicly
- Use direct (non-pooled) Neon endpoints for serverless
- Disable SSL/channel binding

---

## Troubleshooting

### "Connection timeout" on Vercel
- Check `DATABASE_URL` is using `-pooler` endpoint
- Verify it's set in Vercel environment variables
- Test locally: `npx prisma studio`

### "NEXTAUTH_SECRET not set"
- Ensure it's added to **Vercel Environment Variables**
- For local: add to `.env.local`
- Regenerate if lost: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`

### "Migrations not running"
- Check GitHub Actions logs: **repo → Actions → Deploy migrations**
- Manually run: `npx prisma migrate deploy` (after downloading env with Vercel CLI)
- Verify `DATABASE_URL` secret is set in GitHub

### "Admin login fails"
- Check NEXTAUTH_URL matches your domain
- Verify admin user exists in database
- Check password was hashed with bcryptjs

### "Cold start takes 10 seconds"
- Normal for serverless + Neon's scale-to-zero
- Next request is instant
- Cache queries with [Prisma Accelerate](https://www.prisma.io/data-platform/accelerate) for faster starts

---

## Optional: Advanced Configuration

### Use Neon API Key (for CI/CD)
Instead of storing `DATABASE_URL`, use Neon API key to generate it:
1. Get API key from Neon dashboard
2. Store in GitHub Actions secret
3. Generate URL in workflow:
```yaml
- run: |
    BRANCH_ID=$(curl -H "Authorization: Bearer ${{ secrets.NEON_API_KEY }}" \
      https://api.neon.tech/v2/projects/MY_PROJECT_ID/branches | jq '.branches[0].id')
    DATABASE_URL="postgresql://user:pass@host-pooler.region.neon.tech/neondb"
```

### Prisma Accelerate (Query Caching)
For faster queries on Vercel:
1. Enable in Vercel project settings
2. Update `.env`: `PRISMA_ACCELERATE_URL=...`
3. Update client: `new PrismaClient().$extends(withAccelerate())`

---

## Checklist

- [ ] Create Neon project and get pooled URL
- [ ] Generate `NEXTAUTH_SECRET`
- [ ] Add `DATABASE_URL` to GitHub Actions secrets
- [ ] Connect Vercel to GitHub repo
- [ ] Set environment variables in Vercel
- [ ] Verify `/api/health` returns 200
- [ ] Test admin login
- [ ] Run E2E tests: `npm test`
- [ ] Monitor logs for errors

---

Done! Your Rapor Digital is now live. 🎉

For questions, see [Neon docs](https://neon.com/docs) or [Vercel docs](https://vercel.com/docs).
