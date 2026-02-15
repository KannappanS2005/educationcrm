# Changelog

All notable changes to the EduFlow project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Initial release of EduFlow - Education CRM & Operations Management System
- Complete lead management system with Google Sheets integration
- Student enrollment and management
- Role-based dashboards (Admin, Counselor, Faculty, Fee/Marketing)
- Course and batch management
- Attendance tracking with multiple status options
- Test management and grading system
- Fee collection and payment tracking
- Revenue analytics and reporting
- Marketing tools (poster creation, QR codes)
- Internal messaging system
- Calendar view for batches and tests
- PDF report generation
- User authentication and authorization
- RESTful API endpoints
- Database seeding scripts
- Comprehensive utility scripts for database management

### Features by Module

#### Lead Management
- Google Sheets automatic sync
- Lead activity timeline
- Follow-up reminders
- Lead status workflow
- Demo batch assignment
- Counselor assignment

#### Student Management
- Lead to student conversion
- Batch assignment
- Faculty assignment
- Fee tracking
- Payment history
- Attendance records
- Test results

#### Course & Batch
- Course catalog with fees and duration
- Regular and demo batches
- Faculty assignment to batches
- Session tracking with topics
- Batch calendar view

#### Fee & Payments
- Multiple payment methods (Cash, UPI, Bank Transfer, Cheque)
- Payment reports
- Revenue analytics
- Monthly revenue trends
- Course-wise revenue breakdown
- PDF export functionality

#### Faculty Tools
- Attendance management
- Test creation
- Grade entry for students and demo leads
- Student performance tracking
- Calendar with upcoming tests

#### Marketing
- Poster creation (portrait/landscape)
- QR code generation
- Lead source analytics

#### Communication
- Real-time messaging
- Notification system
- Personal notes with priorities

### Technical Stack
- Next.js 16.1 with App Router
- React 19.2
- TypeScript 5
- Prisma 7.3 ORM
- PostgreSQL database
- NextAuth.js authentication
- Tailwind CSS 4
- Radix UI components
- Google APIs integration

### Database Schema
- User management with 4 roles
- Lead tracking
- Student records
- Course catalog
- Batch management
- Payment tracking
- Attendance records
- Test results
- Messages and notes

---

## Version History

### [0.1.0] - 2026-02-15

Initial development version with complete CRM functionality for education institutes.

---

## Future Roadmap

### Planned Features
- [ ] Email notifications for follow-ups and payment reminders
- [ ] SMS integration for automated notifications
- [ ] Bulk operations (bulk SMS, bulk email)
- [ ] Advanced analytics dashboard
- [ ] Student portal for viewing attendance and grades
- [ ] Parent portal functionality
- [ ] Mobile app (React Native)
- [ ] WhatsApp integration for updates
- [ ] Certificate generation
- [ ] Automated backup system
- [ ] Multi-language support
- [ ] Advanced reporting (custom reports)
- [ ] Integration with popular payment gateways
- [ ] Video call integration for online classes

### Known Issues
- None reported in current version

---

## Upgrade Guide

When upgrading between versions, follow these steps:

1. Backup your database
2. Pull the latest code
3. Run `npm install` to update dependencies
4. Run `npm run db:migrate:node` to apply database migrations
5. Review the changelog for breaking changes
6. Test in a development environment before deploying to production

---

For detailed information about a specific version, see the corresponding release notes on GitHub.
