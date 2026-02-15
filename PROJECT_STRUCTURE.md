# Project Structure Overview

This document provides a comprehensive overview of the EduFlow project structure, explaining the purpose and organization of each directory and key files.

## Root Directory

```
educationcrm/
├── .github/                    # GitHub-specific configurations
├── .next/                      # Next.js build output (gitignored)
├── node_modules/               # Dependencies (gitignored)
├── prisma/                     # Database schema and migrations
├── public/                     # Static assets
├── scripts/                    # Utility and maintenance scripts
├── src/                        # Application source code
├── .env                        # Environment variables (gitignored)
├── .env.example                # Environment variable template
├── .gitignore                  # Git ignore rules
├── API.md                      # API documentation
├── CHANGELOG.md                # Version history and changes
├── CONTRIBUTING.md             # Contribution guidelines
├── DEPLOYMENT.md               # Deployment instructions
├── LICENSE                     # MIT License
├── README.md                   # Project documentation
├── SECURITY.md                 # Security policies
├── components.json             # shadcn/ui configuration
├── eslint.config.mjs           # ESLint configuration
├── next.config.ts              # Next.js configuration
├── package.json                # Project dependencies and scripts
├── postcss.config.mjs          # PostCSS configuration
├── tsconfig.json               # TypeScript configuration
└── tailwind.config.ts          # Tailwind CSS configuration (if exists)
```

## Directory Breakdown

### `.github/`
GitHub-specific files for issue templates, PR templates, and workflows.

```
.github/
├── ISSUE_TEMPLATE/
│   ├── bug_report.md           # Bug report template
│   └── feature_request.md      # Feature request template
└── pull_request_template.md    # Pull request template
```

### `prisma/`
Database schema, migrations, and seeding scripts.

```
prisma/
├── migrations/                 # Database migration history
│   └── [timestamp]_[name]/     # Individual migrations
├── schema.prisma               # Prisma schema definition
├── seed.ts                     # Database seeding script (TypeScript)
└── seed.js                     # Database seeding script (JavaScript)
```

**Key Models:**
- User (Admin, Counselor, Faculty, FeeMarketing roles)
- Lead (with status tracking and activities)
- Student (converted from leads)
- Course & Batch (regular and demo batches)
- Payment (fee collection)
- Attendance & TestResult
- Message & Note (communication)
- Poster & ReportLog (marketing)

### `public/`
Static files served directly by the web server.

```
public/
├── images/                     # Static images
├── icons/                      # Favicon and app icons
├── fonts/                      # Custom fonts
└── [other-assets]              # Other static assets
```

### `scripts/`
Utility scripts for database management, testing, and debugging.

```
scripts/
├── utilities/                  # Database utility scripts
│   ├── add-example-users.js
│   ├── cleanup-users.js
│   ├── update-sources.js
│   └── [other utilities]
├── sql/                        # Raw SQL scripts
├── README.md                   # Scripts documentation
├── reset-admin-password.js
├── test-google-sheets-sync.js
└── [other scripts]
```

See [scripts/README.md](scripts/README.md) for detailed documentation.

### `src/`
Main application source code.

```
src/
├── actions/                    # Server actions
├── app/                        # Next.js App Router
├── components/                 # React components
├── lib/                        # Utility libraries
├── services/                   # External service integrations
└── types/                      # TypeScript type definitions
```

## `src/` Deep Dive

### `src/actions/`
Server-side actions for data mutations (using Next.js Server Actions).

```
actions/
├── auth.ts                     # Authentication actions
├── leads.ts                    # Lead CRUD operations
├── students.ts                 # Student management
├── courses.ts                  # Course/batch management
├── payments.ts                 # Payment processing
├── attendance.ts               # Attendance marking
├── tests.ts                    # Test and grade management
├── messages.ts                 # Internal messaging
├── notes.ts                    # Personal notes
└── marketing.ts                # Marketing tools
```

### `src/app/`
Next.js App Router with file-based routing.

```
app/
├── (auth)/                     # Protected routes (authenticated)
│   ├── dashboard/              # Main dashboard
│   ├── leads/                  # Lead management
│   │   └── [leadId]/           # Individual lead details
│   ├── students/               # Student management
│   │   └── [studentId]/        # Individual student details
│   ├── courses/                # Course management
│   ├── batches/                # Batch management
│   │   └── [batchId]/          # Batch details
│   ├── fees/                   # Fee collection
│   ├── attendance/             # Attendance tracking
│   ├── tests/                  # Test management
│   ├── marketing/              # Marketing tools
│   ├── calendar/               # Calendar view
│   ├── messages/               # Internal messaging
│   ├── notes/                  # Personal notes
│   └── settings/               # User settings
├── api/                        # API routes
│   ├── auth/                   # NextAuth configuration
│   │   └── [...nextauth]/
│   └── sync/                   # Sync endpoints
│       └── google-sheets/
├── login/                      # Login page
├── layout.tsx                  # Root layout
├── page.tsx                    # Home page (redirects to dashboard)
└── globals.css                 # Global styles
```

### `src/components/`
Reusable React components organized by feature.

```
components/
├── ui/                         # Base UI components (Radix UI + custom)
│   ├── button.tsx
│   ├── input.tsx
│   ├── dialog.tsx
│   ├── table.tsx
│   ├── card.tsx
│   └── [other ui]
├── dashboard/                  # Dashboard-specific components
│   ├── stats-card.tsx
│   ├── recent-leads.tsx
│   └── analytics-chart.tsx
├── leads/                      # Lead management components
│   ├── lead-table.tsx
│   ├── lead-dialog.tsx
│   ├── lead-activity-timeline.tsx
│   └── convert-dialog.tsx
├── students/                   # Student management components
│   ├── student-table.tsx
│   ├── student-dialog.tsx
│   └── payment-history.tsx
├── courses/                    # Course management components
│   ├── course-table.tsx
│   └── course-dialog.tsx
├── batches/                    # Batch management components
│   ├── batch-list.tsx
│   ├── batch-dialog.tsx
│   └── attendance-sheet.tsx
├── tests/                      # Test management components
│   ├── test-list.tsx
│   ├── test-dialog.tsx
│   └── grade-entry.tsx
├── marketing/                  # Marketing components
│   ├── poster-creator.tsx
│   └── qr-generator.tsx
└── layout/                     # Layout components
    ├── header.tsx
    ├── sidebar.tsx
    ├── nav.tsx
    └── footer.tsx
```

### `src/lib/`
Utility functions and shared libraries.

```
lib/
├── auth.ts                     # NextAuth configuration
├── db.ts                       # Prisma client instance
├── utils.ts                    # General utilities (cn, formatters)
├── constants.ts                # Application constants
├── validators.ts               # Input validation schemas
└── permissions.ts              # Role-based permission checks
```

### `src/services/`
External service integrations.

```
services/
├── google-sheets.ts            # Google Sheets API integration
├── email.ts                    # Email service (future)
└── sms.ts                      # SMS service (future)
```

### `src/types/`
TypeScript type definitions and interfaces.

```
types/
├── index.ts                    # Main type exports
├── prisma.ts                   # Prisma-generated types
└── api.ts                      # API response types
```

## Configuration Files

### `package.json`
Project metadata and dependencies.

**Key Scripts:**
- `dev` - Run development server
- `build` - Create production build
- `start` - Start production server
- `lint` - Run ESLint
- `db:migrate:node` - Run database migrations
- `db:generate:node` - Generate Prisma Client
- `db:push` - Push schema changes (dev only)

### `tsconfig.json`
TypeScript compiler configuration with strict mode enabled and path aliases.

**Path Aliases:**
- `@/*` → `src/*`

### `next.config.ts`
Next.js configuration for build optimization, image domains, and environment variables.

### Component Organization Principles

1. **Feature-based**: Components are grouped by feature (leads, students, etc.)
2. **Reusability**: Common UI components in `ui/` folder
3. **Co-location**: Related components are kept together
4. **Naming**: Clear, descriptive names following PascalCase

## Data Flow

```
User Interaction
    ↓
Client Component (src/components/)
    ↓
Server Action (src/actions/)
    ↓
Prisma ORM (src/lib/db.ts)
    ↓
PostgreSQL Database
```

## Authentication Flow

```
Login Page (app/login)
    ↓
NextAuth.js (app/api/auth)
    ↓
Credential Provider
    ↓
Database Verification (src/lib/auth.ts)
    ↓
Session Creation (JWT)
    ↓
Protected Routes (app/(auth)/)
```

## Role-Based Access

Access control is implemented at multiple levels:

1. **Middleware** - Route-level protection
2. **Server Actions** - Permission checks before mutations
3. **UI Components** - Conditional rendering based on role
4. **Database** - Row-level security (future enhancement)

## Development Workflow

```
1. Feature Planning
2. Database Schema Update (prisma/schema.prisma)
3. Run Migration (npm run db:migrate:node)
4. Create Server Actions (src/actions/)
5. Build UI Components (src/components/)
6. Create Page Routes (src/app/)
7. Test & Debug
8. Document (API.md, CHANGELOG.md)
9. Deploy
```

## File Naming Conventions

- **Components**: `kebab-case.tsx` (e.g., `lead-table.tsx`)
- **Pages**: `page.tsx` (Next.js convention)
- **Layouts**: `layout.tsx` (Next.js convention)
- **Actions**: `lowercase.ts` (e.g., `leads.ts`)
- **Types**: `lowercase.ts` (e.g., `index.ts`)

## Import Organization

Imports should be ordered as follows:

1. External libraries (React, Next.js, etc.)
2. Internal components (`@/components`)
3. Internal utilities (`@/lib`)
4. Types (`@/types`)
5. Styles

Example:
```typescript
import { useState } from 'react'
import { useRouter } from 'next/navigation'

import { Button } from '@/components/ui/button'
import { LeadTable } from '@/components/leads/lead-table'

import { cn } from '@/lib/utils'
import { Lead } from '@/types'
```

## Best Practices

1. **Use Server Components by default** - Only use Client Components when needed
2. **Server Actions for mutations** - Keep data mutations on the server
3. **Type safety** - Use TypeScript types for all props and data
4. **Error handling** - Gracefully handle errors with try-catch
5. **Loading states** - Show loading indicators for async operations
6. **Responsive design** - Mobile-first approach
7. **Accessibility** - Use semantic HTML and ARIA labels
8. **Code reusability** - Extract common logic into utilities
9. **Documentation** - Comment complex logic
10. **Testing** - Test critical paths manually before deployment

---

For more details on specific features, see the [README.md](README.md) and [API.md](API.md).
