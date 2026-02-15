# Scripts Directory

This directory contains utility scripts for managing the Education CRM database and application.

## Directory Structure

### `/utilities/`
Utility scripts for database management and debugging.

### `/sql/`
Raw SQL files for database operations.

### Root Scripts
- `test-course-query.ts` - Test script for validating course queries

---

## Utility Scripts Reference

### Database Setup Scripts
- **`add-example-users.js`** - Adds example users to the database for testing
- **`add-usernames.js`** - Adds usernames to existing user records
- **`setup-proper-users.js`** - Sets up proper user accounts with correct roles

### Database Cleanup Scripts
- **`cleanup-courses.js`** - Removes duplicate or invalid course records
- **`cleanup-users.js`** - Cleans up user records and removes duplicates
- **`remove-email-constraints.js`** - Removes email uniqueness constraints
- **`remove-owner-role.js`** - Removes deprecated OWNER role from database

### Database Update Scripts
- **`update-courses.js`** - Updates course information in bulk
- **`update-sources.js`** - Updates lead source information
- **`update-usernames.js`** - Updates username fields for users
- **`redistribute-leads.js`** - Redistributes leads among counselors

### Database Fix Scripts
- **`fix-constraints.js`** - Fixes database constraint issues
- **`fix-course-names.js`** - Corrects course name formatting
- **`drop-email-index.js`** - Drops email index if needed

### Debug & Check Scripts
- **`debug-auth.js`** - Debugs authentication issues
- **`check-table.js`** - Checks database table structure
- **`check-users.js`** - Validates user records
- **`final-check.js`** - Performs final validation checks

---

## SQL Files

### `update-courses.sql`
Raw SQL script for updating course records directly in the database.

---

## Usage

Most utility scripts can be run directly with Node.js:

```bash
node scripts/utilities/script-name.js
```

For TypeScript scripts in the root:

```bash
npx ts-node scripts/test-course-query.ts
```

> [!WARNING]
> Many of these scripts modify database records directly. Always backup your database before running cleanup or update scripts.

> [!CAUTION]
> Scripts in the `/utilities/` folder are one-time use or debugging tools. They should not be run in production without careful review.
