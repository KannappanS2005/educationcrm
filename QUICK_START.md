# Quick Start Guide

Get EduFlow up and running in 5 minutes!

## Prerequisites

- Node.js 18+ installed
- PostgreSQL database (local or cloud)
- Google Cloud account (for Sheets integration)

## 🚀 Quick Setup (5 Minutes)

### 1. Clone & Install (1 min)

```bash
git clone https://github.com/yourusername/educationcrm.git
cd educationcrm
npm install
```

### 2. Database Setup (2 min)

**Option A: Local PostgreSQL**
```bash
# Create database
createdb educationcrm

# Update .env
echo "DATABASE_URL=postgresql://localhost:5432/educationcrm" > .env
```

**Option B: Neon (Cloud - Recommended)**
1. Go to [neon.tech](https://neon.tech) and sign up
2. Create a new project
3. Copy the connection string
4. Add to `.env`:
   ```
   DATABASE_URL="postgresql://..."
   ```

### 3. Configure Environment (1 min)

```bash
# Copy example env file
cp .env.example .env

# Edit .env and add:
# - DATABASE_URL (from step 2)
# - NEXTAUTH_SECRET (generate with: openssl rand -base64 32)
# - NEXTAUTH_URL="http://localhost:3000"
```

**Generate auth secret:**
```bash
# On macOS/Linux:
openssl rand -base64 32

# On Windows (PowerShell):
[Convert]::ToBase64String((1..32 | ForEach-Object { Get-Random -Maximum 256 }))
```

### 4. Setup Database (1 min)

```bash
# Generate Prisma Client
npm run db:generate:node

# Run migrations
npm run db:migrate:node

# Seed initial data (creates admin user)
npx ts-node prisma/seed.ts
```

### 5. Start Development Server (< 1 min)

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

**Default Login:**
- Username: `admin`
- Password: `admin123`

🎉 **You're all set!** Change the admin password immediately.

---

## ⚡ Google Sheets Integration (Optional)

For automatic lead intake from Google Sheets:

### 1. Create Service Account (3 min)

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project
3. Enable **Google Sheets API**
4. Create a **Service Account**:
   - IAM & Admin → Service Accounts → Create
   - Download JSON key file

### 2. Configure Environment (1 min)

Extract from the downloaded JSON:

```env
GOOGLE_SHEETS_CLIENT_EMAIL="service-account@project.iam.gserviceaccount.com"
GOOGLE_SHEETS_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
GOOGLE_SHEET_ID="your-sheet-id-from-url"
```

### 3. Share Your Sheet (1 min)

1. Open your Google Sheet
2. Click "Share"
3. Add the service account email with **Editor** access

### 4. Test Sync

Visit: `http://localhost:3000/api/sync/google-sheets`

✅ **Sheet Format:**
| Name | Phone | Email | Source | Course |
|------|-------|-------|--------|--------|
| John Doe | 9876543210 | john@example.com | Facebook | WEBDEV |

---

## 📱 Next Steps

### Create Your First Course

1. Login as admin
2. Navigate to **Courses**
3. Click **"Add Course"**
4. Fill in details (name, code, fees, duration)

### Add a Counselor

1. Go to **Settings** → **Users**
2. Click **"Add User"**
3. Set role to **COUNSELOR**

### Add Your First Lead

**Option 1: Manual Entry**
1. Navigate to **Leads**
2. Click **"Add Lead"**
3. Fill in details

**Option 2: Google Sheets Sync**
1. Add leads to your Google Sheet
2. Visit sync endpoint or wait for auto-sync

### Convert Lead to Student

1. Open a lead
2. Click **"Convert to Student"**
3. Select course and batch
4. Set fee amount

---

## 🎯 Common Tasks

### Reset Admin Password
```bash
node scripts/reset-admin-password.js
```

### Add Example Data
```bash
node scripts/seed-realistic-data.js
```

### View Database
```bash
npx prisma studio
```

### Run Tests
```bash
npm test
```

---

## 🐛 Troubleshooting

### "Can't reach database server"
- Check DATABASE_URL in `.env`
- Ensure PostgreSQL is running
- Test connection: `psql $DATABASE_URL`

### "Prisma Client not generated"
```bash
npm run db:generate:node
```

### Build fails
```bash
# Clean install
rm -rf node_modules package-lock.json
npm install
```

### Port 3000 already in use
```bash
# Use different port
PORT=3001 npm run dev
```

---

## 📚 Learn More

- [Full Documentation](README.md)
- [API Reference](API.md)
- [Deployment Guide](DEPLOYMENT.md)
- [Project Structure](PROJECT_STRUCTURE.md)

---

## 🆘 Need Help?

- Check [Troubleshooting](DEPLOYMENT.md#troubleshooting)
- Open an [Issue](https://github.com/yourusername/educationcrm/issues)
- Read [Contributing Guide](CONTRIBUTING.md)

---

**Happy Building! 🚀**
