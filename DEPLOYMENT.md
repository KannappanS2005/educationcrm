# Deployment Guide

This guide will help you deploy EduFlow to production environments.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Environment Configuration](#environment-configuration)
3. [Database Setup](#database-setup)
4. [Deployment Platforms](#deployment-platforms)
5. [Post-Deployment](#post-deployment)
6. [Troubleshooting](#troubleshooting)

## Prerequisites

Before deploying, ensure you have:

- A PostgreSQL database (recommended: Neon, Supabase, or Railway)
- A Google Cloud Project with Sheets API enabled
- Service account credentials for Google Sheets
- Environment variables configured
- Node.js 18.x or higher

## Environment Configuration

### 1. Database

For production, use a managed PostgreSQL service:

**Neon (Recommended)**
- Sign up at [neon.tech](https://neon.tech)
- Create a new project
- Copy the connection string
- Set as `DATABASE_URL` in your environment variables

**Supabase**
- Sign up at [supabase.com](https://supabase.com)
- Create a new project
- Navigate to Settings → Database
- Copy the connection string (Session mode recommended for serverless)

**Railway**
- Sign up at [railway.app](https://railway.app)
- Create a new PostgreSQL database
- Copy the connection string

### 2. Authentication Secret

Generate a secure secret for NextAuth:

```bash
openssl rand -base64 32
```

Set this as `NEXTAUTH_SECRET` in your environment variables.

### 3. Google Sheets API

1. Go to [Google Cloud Console](https://console.cloud.google.com)
2. Create a new project or select an existing one
3. Enable the Google Sheets API
4. Create a Service Account:
   - Go to IAM & Admin → Service Accounts
   - Click "Create Service Account"
   - Give it a name and description
   - Click "Create and Continue"
   - Skip optional steps and click "Done"
5. Generate a key:
   - Click on the created service account
   - Go to "Keys" tab
   - Click "Add Key" → "Create new key"
   - Choose JSON format
   - Download the key file
6. Extract credentials:
   - Open the downloaded JSON file
   - Copy `client_email` → Set as `GOOGLE_SHEETS_CLIENT_EMAIL`
   - Copy `private_key` → Set as `GOOGLE_SHEETS_PRIVATE_KEY`
7. Share your Google Sheet:
   - Open your lead intake Google Sheet
   - Click "Share"
   - Add the service account email with Editor permissions

## Database Setup

### Run Migrations

After connecting your database, run migrations:

```bash
# Generate Prisma Client
npm run db:generate:node

# Run migrations
npm run db:migrate:node
```

### Seed Initial Data (Optional)

For a fresh installation, seed the database with initial users and courses:

```bash
npx ts-node prisma/seed.ts
```

This will create:
- Default admin user (username: `admin`, password: `admin123`)
- Sample courses
- Example counselor and faculty users

**⚠️ Important:** Change default passwords immediately after deployment!

## Deployment Platforms

### Vercel (Recommended)

1. **Install Vercel CLI**
   ```bash
   npm install -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy**
   ```bash
   vercel
   ```

4. **Set Environment Variables**
   - Go to your Vercel dashboard
   - Select your project
   - Navigate to Settings → Environment Variables
   - Add all variables from `.env.example`

5. **Add Production Domain**
   - In project settings, add your custom domain
   - Update `NEXTAUTH_URL` to your production domain

### Railway

1. **Create a new project**
   - Go to [railway.app](https://railway.app)
   - Click "New Project"
   - Choose "Deploy from GitHub repo"

2. **Add PostgreSQL**
   - Click "New" → "Database" → "PostgreSQL"
   - Copy the connection string

3. **Set Environment Variables**
   - Go to your service settings
   - Add all environment variables
   - Set `DATABASE_URL` from the PostgreSQL service

4. **Deploy**
   - Railway will automatically deploy on git push

### Netlify

1. **Install Netlify CLI**
   ```bash
   npm install -g netlify-cli
   ```

2. **Deploy**
   ```bash
   netlify deploy --prod
   ```

3. **Configure Environment Variables**
   - Go to Site settings → Environment variables
   - Add all required variables

### Docker (Self-Hosted)

1. **Create Dockerfile** (if not exists)
   ```dockerfile
   FROM node:18-alpine
   
   WORKDIR /app
   
   COPY package*.json ./
   RUN npm ci
   
   COPY . .
   RUN npm run build
   
   EXPOSE 3000
   
   CMD ["npm", "start"]
   ```

2. **Create docker-compose.yml**
   ```yaml
   version: '3.8'
   
   services:
     app:
       build: .
       ports:
         - "3000:3000"
       environment:
         - DATABASE_URL=${DATABASE_URL}
         - NEXTAUTH_URL=${NEXTAUTH_URL}
         - NEXTAUTH_SECRET=${NEXTAUTH_SECRET}
         - GOOGLE_SHEETS_CLIENT_EMAIL=${GOOGLE_SHEETS_CLIENT_EMAIL}
         - GOOGLE_SHEETS_PRIVATE_KEY=${GOOGLE_SHEETS_PRIVATE_KEY}
         - GOOGLE_SHEET_ID=${GOOGLE_SHEET_ID}
       depends_on:
         - db
     
     db:
       image: postgres:15
       environment:
         POSTGRES_DB: educationcrm
         POSTGRES_USER: postgres
         POSTGRES_PASSWORD: your_password
       volumes:
         - postgres_data:/var/lib/postgresql/data
   
   volumes:
     postgres_data:
   ```

3. **Deploy**
   ```bash
   docker-compose up -d
   ```

## Post-Deployment

### 1. Verify Database Connection

Test that migrations ran successfully:

```bash
# View tables
npx prisma studio
```

### 2. Create Admin User

If not seeded, create an admin user manually:

```bash
node scripts/reset-admin-password.js
```

### 3. Test Authentication

- Try logging in with admin credentials
- Verify session persistence
- Test role-based access control

### 4. Configure Google Sheets Sync

1. Test the sync endpoint: `https://your-domain.com/api/sync/google-sheets`
2. Set up a scheduled task (cron job) to sync periodically

**Using Vercel Cron:**
- Create `vercel.json`:
  ```json
  {
    "crons": [{
      "path": "/api/sync/google-sheets",
      "schedule": "*/30 * * * *"
    }]
  }
  ```

### 5. Security Checklist

- [ ] All default passwords changed
- [ ] NEXTAUTH_SECRET is strong and secure
- [ ] Database credentials are secure
- [ ] HTTPS is enabled
- [ ] Service account has minimal permissions
- [ ] `.env` file is not committed to git
- [ ] Error messages don't expose sensitive information

### 6. Performance Optimization

- Enable caching for static assets
- Use CDN for image assets
- Enable database connection pooling
- Monitor database query performance

## Monitoring

### Recommended Tools

- **Vercel Analytics** - For Vercel deployments
- **Sentry** - Error tracking
- **LogRocket** - Session replay
- **DataDog** - Full-stack monitoring
- **Prisma Accelerate** - Database query monitoring

### Health Checks

Create a health check endpoint for monitoring:

```typescript
// app/api/health/route.ts
export async function GET() {
  try {
    // Test database connection
    await prisma.$queryRaw`SELECT 1`
    
    return new Response(JSON.stringify({ status: 'healthy' }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' }
    })
  } catch (error) {
    return new Response(JSON.stringify({ status: 'unhealthy' }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' }
    })
  }
}
```

## Troubleshooting

### Database Connection Issues

**Error:** `Can't reach database server`

- Check DATABASE_URL format
- Verify database server is running
- Check firewall rules
- Ensure IP whitelist includes your deployment server

### Build Failures

**Error:** `Prisma Client not generated`

```bash
# Add to package.json build script
"build": "prisma generate && next build"
```

### Authentication Issues

**Error:** `[next-auth][error][JWT_SESSION_ERROR]`

- Verify NEXTAUTH_SECRET is set
- Check NEXTAUTH_URL matches your domain
- Ensure cookies are enabled

### Google Sheets Sync Fails

- Verify service account email has access to the sheet
- Check that GOOGLE_SHEETS_PRIVATE_KEY includes `\n` characters
- Ensure Google Sheets API is enabled in Google Cloud Console

### Performance Issues

- Enable PostgreSQL connection pooling
- Use Prisma connection pooling for serverless
- Optimize database queries with indexes
- Enable Next.js image optimization

## Backup Strategy

### Database Backups

**Automated Backups:**
- Most cloud providers offer automatic backups
- Configure daily backups with 30-day retention

**Manual Backup:**
```bash
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql
```

**Restore:**
```bash
psql $DATABASE_URL < backup_20260215.sql
```

### Application Backups

- Keep versioned releases in GitHub
- Tag production releases
- Store environment variables securely (use a secrets manager)

## Scaling Considerations

### Database Scaling

- Enable read replicas for read-heavy operations
- Use connection pooling (PgBouncer)
- Consider database sharding for very large datasets

### Application Scaling

- Use serverless deployments (Vercel, Netlify)
- Enable horizontal scaling with load balancers
- Implement caching layers (Redis)

### File Storage

- Move uploaded files to cloud storage (S3, CloudFlare R2)
- Use CDN for static assets

## Support

For deployment issues:
1. Check the [Troubleshooting](#troubleshooting) section
2. Review deployment logs
3. Open an issue on GitHub

---

**Need help?** Open an issue on GitHub with the `deployment` label.
