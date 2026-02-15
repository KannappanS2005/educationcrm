# 🎓 EduFlow - Education CRM & Operations Management System

A comprehensive, full-stack web application designed to streamline education institute operations, including lead management, student enrollment, attendance tracking, fee collection, and faculty coordination.

![Next.js](https://img.shields.io/badge/Next.js-16.1-black?style=flat-square&logo=next.js)
![React](https://img.shields.io/badge/React-19.2-blue?style=flat-square&logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=flat-square&logo=typescript)
![Prisma](https://img.shields.io/badge/Prisma-7.3-2D3748?style=flat-square&logo=prisma)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-336791?style=flat-square&logo=postgresql)

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Setup](#-environment-setup)
- [Database Setup](#-database-setup)
- [User Roles](#-user-roles)
- [Key Features by Role](#-key-features-by-role)
- [Scripts & Utilities](#-scripts--utilities)
- [Contributing](#-contributing)
- [License](#-license)

## ✨ Features

### 🎯 Lead Management
- **Google Sheets Integration** - Automatic lead intake from Google Sheets
- **Smart Lead Distribution** - Automatic assignment to counselors
- **Lead Tracking** - Complete activity timeline and follow-up management
- **Status Workflow** - NEW → CONTACTED → DEMO → STUDENT/LOST
- **Demo Batch Management** - Assign leads to demo batches

### 👥 Student Management
- **Enrollment Process** - Convert leads to students seamlessly
- **Batch Assignment** - Organize students into regular batches
- **Faculty Assignment** - Link students with dedicated faculty
- **Attendance Tracking** - Daily attendance with multiple status options
- **Performance Monitoring** - Test results and grade management

### 💰 Fee & Payment Management
- **Payment Collection** - Track payments via Cash, UPI, Bank Transfer, Cheque
- **Fee Reports** - Comprehensive revenue analytics and reports
- **Payment Reminders** - Track next payment dates
- **Revenue Analytics** - Monthly collection trends, course-wise revenue
- **PDF Reports** - Generate downloadable fee collection reports

### 📚 Course & Batch Management
- **Course Catalog** - Create and manage courses with fees and duration
- **Batch Scheduling** - Regular and demo batches with faculty assignment
- **Session Tracking** - Record batch sessions with topics and notes
- **Calendar View** - Visualize batches, tests, and important dates

### 📊 Faculty Tools
- **Attendance Management** - Mark attendance for assigned batches
- **Test Management** - Create tests, upload question papers, enter grades
- **Student Progress** - Monitor student performance and attendance
- **Calendar** - View upcoming tests and batch schedules

### 💬 Communication
- **Internal Messaging** - Real-time messaging between users
- **Notifications** - Stay updated on important events
- **Notes System** - Personal notes with categories and priorities

### 📈 Marketing & Analytics
- **Marketing Tools** - Create promotional posters (portrait & landscape)
- **QR Code Generation** - Generate QR codes for courses and campaigns
- **Lead Source Tracking** - Analyze lead sources and conversion rates
- **Dashboard Analytics** - Real-time insights for all roles

## 🛠️ Tech Stack

### Frontend
- **Next.js 16.1** - React framework with App Router
- **React 19.2** - Modern React with Server Components
- **TypeScript** - Type-safe development
- **Tailwind CSS 4** - Utility-first styling
- **Radix UI** - Accessible component primitives
- **Framer Motion** - Smooth animations
- **Recharts** - Data visualization
- **Lucide React** - Beautiful icons

### Backend
- **Next.js API Routes** - Serverless API endpoints
- **NextAuth.js** - Secure authentication
- **Prisma 7.3** - Type-safe ORM
- **PostgreSQL** - Robust relational database
- **Google APIs** - Sheets integration for lead intake

### Additional Tools
- **html2pdf.js** - PDF generation
- **bcryptjs** - Password hashing
- **react-qr-code** - QR code generation
- **date-fns** - Date manipulation

## 📁 Project Structure

```
educationcrm/
├── prisma/
│   ├── schema.prisma          # Database schema
│   ├── migrations/            # Database migrations
│   └── seed.ts                # Database seeding script
├── public/                    # Static assets
├── scripts/
│   ├── utilities/             # Database utility scripts
│   └── README.md              # Scripts documentation
├── src/
│   ├── actions/               # Server actions
│   │   ├── auth.ts            # Authentication actions
│   │   ├── leads.ts           # Lead management
│   │   ├── students.ts        # Student management
│   │   ├── courses.ts         # Course management
│   │   └── payments.ts        # Payment processing
│   ├── app/                   # Next.js App Router
│   │   ├── (auth)/            # Auth-protected routes
│   │   │   ├── dashboard/     # Main dashboard
│   │   │   ├── leads/         # Lead management
│   │   │   ├── students/      # Student management
│   │   │   ├── courses/       # Course management
│   │   │   ├── batches/       # Batch management
│   │   │   ├── fees/          # Fee collection
│   │   │   ├── marketing/     # Marketing tools
│   │   │   ├── calendar/      # Calendar view
│   │   │   └── messages/      # Internal messaging
│   │   ├── api/               # API routes
│   │   │   ├── auth/          # NextAuth configuration
│   │   │   └── sync/          # Google Sheets sync
│   │   └── login/             # Login page
│   ├── components/            # React components
│   │   ├── ui/                # Reusable UI components
│   │   ├── leads/             # Lead-specific components
│   │   ├── students/          # Student-specific components
│   │   ├── courses/           # Course-specific components
│   │   └── dashboard/         # Dashboard components
│   ├── lib/
│   │   ├── auth.ts            # Auth configuration
│   │   ├── db.ts              # Database client
│   │   └── utils.ts           # Utility functions
│   ├── services/
│   │   └── google-sheets.ts   # Google Sheets integration
│   └── types/                 # TypeScript type definitions
├── .env                       # Environment variables
├── .gitignore                 # Git ignore rules
├── package.json               # Dependencies
├── tsconfig.json              # TypeScript configuration
└── README.md                  # This file
```

## 🚀 Getting Started

### Prerequisites

- **Node.js** 18.x or higher
- **npm** or **yarn** package manager
- **PostgreSQL** database (local or cloud)
- **Google Cloud Project** (for Google Sheets integration)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/educationcrm.git
   cd educationcrm
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` and configure the required variables (see [Environment Setup](#-environment-setup))

4. **Set up the database**
   ```bash
   # Generate Prisma Client
   npm run db:generate:node
   
   # Run migrations
   npm run db:migrate:node
   
   # Seed the database (optional)
   npx ts-node prisma/seed.ts
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🔧 Environment Setup

Create a `.env` file in the root directory with the following variables:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/educationcrm"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"  # Generate with: openssl rand -base64 32

# Google Sheets Integration
GOOGLE_SHEETS_CLIENT_EMAIL="your-service-account@project.iam.gserviceaccount.com"
GOOGLE_SHEETS_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
GOOGLE_SHEET_ID="your-google-sheet-id"

# Optional: Email Configuration (for future features)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="587"
SMTP_USER="your-email@gmail.com"
SMTP_PASSWORD="your-app-password"
```

### Setting up Google Sheets Integration

1. Create a Google Cloud Project
2. Enable Google Sheets API
3. Create a Service Account
4. Download the service account JSON key
5. Share your Google Sheet with the service account email
6. Extract the client email and private key to your `.env` file

## 🗄️ Database Setup

### Using PostgreSQL Locally

```bash
# Install PostgreSQL (if not installed)
# On macOS with Homebrew:
brew install postgresql

# Start PostgreSQL service
brew services start postgresql

# Create database
createdb educationcrm

# Update DATABASE_URL in .env
DATABASE_URL="postgresql://localhost:5432/educationcrm"
```

### Using Cloud PostgreSQL (Recommended for Production)

Popular options:
- **Neon** - Serverless PostgreSQL
- **Supabase** - PostgreSQL with additional features
- **Railway** - PostgreSQL with easy deployment
- **Vercel Postgres** - Integrated with Vercel hosting

## 👤 User Roles

The system supports four distinct user roles:

| Role | Description | Access Level |
|------|-------------|--------------|
| **ADMIN** | Full system access, manages all users and settings | All features |
| **COUNSELOR** | Manages leads, converts to students, handles enrollment | Leads, Students, Courses |
| **FACULTY** | Manages classes, attendance, tests, and grading | Batches, Attendance, Tests |
| **FEEMARKETING** | Manages fee collection, generates reports, marketing | Payments, Reports, Marketing |

### Default Admin Credentials (After Seeding)

```
Username: admin
Password: admin123
```

> **⚠️ Important:** Change the default password immediately after first login!

## 🎯 Key Features by Role

### 👨‍💼 Admin Dashboard
- User management (CRUD operations)
- System-wide analytics
- Course and batch management
- Revenue overview
- Lead source analytics

### 📞 Counselor Dashboard
- Lead pipeline view
- Lead activity tracking
- Follow-up reminders
- Student conversion
- Demo batch management

### 👨‍🏫 Faculty Dashboard
- Assigned batch overview
- Attendance management
- Test creation and grading
- Student performance tracking
- Calendar with upcoming tests

### 💼 Fee/Marketing Dashboard
- Fee collection tracking
- Revenue analytics (monthly, by course, by payment method)
- Payment reports (downloadable PDF)
- Marketing poster creation
- QR code generation

## 📜 Scripts & Utilities

The `scripts/` directory contains various utility scripts for database management and debugging. See [scripts/README.md](scripts/README.md) for detailed documentation.

### Common Scripts

```bash
# Reset admin password
node scripts/reset-admin-password.js

# Add example users
node scripts/utilities/add-example-users.js

# Test Google Sheets sync
node scripts/test-google-sheets-sync.js

# Cleanup database
node scripts/utilities/cleanup-users.js
```

> **⚠️ Warning:** Many scripts modify the database directly. Always backup before running cleanup scripts!

## 🏗️ Development

### Building for Production

```bash
# Create production build
npm run build

# Start production server
npm start
```

### Linting

```bash
npm run lint
```

### Database Commands

```bash
# Generate Prisma Client
npm run db:generate:node

# Create a new migration
npm run db:migrate:node

# Push schema changes (development only)
npm run db:push
```

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Coding Standards

- Use TypeScript for all new code
- Follow the existing code style
- Write meaningful commit messages
- Add comments for complex logic
- Update documentation as needed

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- UI components from [Radix UI](https://www.radix-ui.com/)
- Icons from [Lucide](https://lucide.dev/)
- Database ORM by [Prisma](https://www.prisma.io/)

## 📧 Support

For questions or support, please open an issue on GitHub.

---

**Made with ❤️ for Educational Institutes**
