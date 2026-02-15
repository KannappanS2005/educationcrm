# API Documentation

This document describes the API endpoints available in EduFlow.

## Table of Contents

- [Authentication](#authentication)
- [Google Sheets Sync](#google-sheets-sync)
- [Health Check](#health-check)

## Authentication

EduFlow uses NextAuth.js for authentication with credential-based login.

### POST `/api/auth/signin`

Sign in a user with username and password.

**Request Body:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Response:**
```json
{
  "user": {
    "id": "clx...",
    "name": "Admin User",
    "email": "admin@example.com",
    "role": "ADMIN"
  },
  "expires": "2026-03-15T23:14:24.000Z"
}
```

### POST `/api/auth/signout`

Sign out the current user.

### GET `/api/auth/session`

Get the current user session.

**Response:**
```json
{
  "user": {
    "id": "clx...",
    "name": "Admin User",
    "email": "admin@example.com",
    "role": "ADMIN"
  },
  "expires": "2026-03-15T23:14:24.000Z"
}
```

## Google Sheets Sync

### POST `/api/sync/google-sheets`

Synchronize leads from Google Sheets to the database.

**Authentication:** Required (any authenticated user)

**Request Body:** None

**Response:**
```json
{
  "success": true,
  "newLeads": 5,
  "updatedLeads": 2,
  "errors": []
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Failed to connect to Google Sheets",
  "details": "..."
}
```

### Expected Google Sheet Format

The Google Sheet should have the following columns:

| Column | Required | Description | Example |
|--------|----------|-------------|---------|
| Name | Yes | Full name of the lead | "John Doe" |
| Phone | Yes | Phone number (unique) | "9876543210" |
| Email | No | Email address | "john@example.com" |
| Source | No | Lead source | "Facebook", "Website", "Referral" |
| Course | No | Interested course code | "WEBDEV" |
| Status | No | Lead status | "NEW", "CONTACTED", "DEMO" |

**Notes:**
- Phone number is used as the unique identifier
- Existing leads are updated if phone number matches
- New leads are assigned to counselors automatically
- Invalid rows are logged but don't stop the sync

## Server Actions

Server actions are used for data mutations and are called from client components.

### Lead Actions (`src/actions/leads.ts`)

#### `createLead(data)`
Create a new lead manually.

**Parameters:**
```typescript
{
  name: string
  phone: string
  email?: string
  source?: string
  interestedCourseId?: string
}
```

#### `updateLeadStatus(leadId, status)`
Update lead status.

**Parameters:**
- `leadId`: string
- `status`: "NEW" | "CONTACTED" | "DEMO" | "STUDENT" | "LOST"

#### `addLeadActivity(leadId, type, content)`
Add an activity to lead timeline.

**Parameters:**
- `leadId`: string
- `type`: "CALL" | "EMAIL" | "MEETING" | "NOTE"
- `content`: string

### Student Actions (`src/actions/students.ts`)

#### `convertLeadToStudent(data)`
Convert a lead to a student.

**Parameters:**
```typescript
{
  leadId: string
  courseId: string
  batchId?: string
  totalFee: number
  enrollmentDate: Date
}
```

#### `assignFacultyToStudent(studentId, facultyId)`
Assign a faculty to a student.

#### `updateHandoverStatus(studentId, status)`
Update student handover status from counselor to fee/marketing team.

### Course Actions (`src/actions/courses.ts`)

#### `createCourse(data)`
Create a new course.

**Parameters:**
```typescript
{
  name: string
  code: string
  fees: number
  duration?: string
  description?: string
  facultyId?: string
}
```

#### `updateCourse(courseId, data)`
Update course details.

#### `deleteCourse(courseId)`
Delete a course (if no students enrolled).

### Payment Actions (`src/actions/payments.ts`)

#### `recordPayment(data)`
Record a new payment.

**Parameters:**
```typescript
{
  studentId: string
  amount: number
  method: "CASH" | "UPI" | "BANK_TRANSFER" | "CHEQUE" | "OTHER"
  date: Date
  remarks?: string
}
```

#### `getPaymentHistory(studentId)`
Get payment history for a student.

#### `generateFeeReport(params)`
Generate fee collection report.

**Parameters:**
```typescript
{
  startDate?: Date
  endDate?: Date
  courseId?: string
  paymentMethod?: string
}
```

### Batch Actions (`src/actions/batches.ts`)

#### `createBatch(data)`
Create a new batch.

**Parameters:**
```typescript
{
  name: string
  type: "REGULAR" | "DEMO"
  courseId: string
  facultyId?: string
  startDate?: Date
}
```

#### `assignStudentToBatch(studentId, batchId)`
Assign a student to a batch.

#### `markAttendance(data)`
Mark attendance for a batch session.

**Parameters:**
```typescript
{
  batchId: string
  date: Date
  attendanceRecords: Array<{
    studentId?: string
    leadId?: string
    status: "PRESENT" | "ABSENT" | "LATE" | "EXCUSED"
  }>
}
```

### Test Actions (`src/actions/tests.ts`)

#### `createTest(data)`
Create a new test.

**Parameters:**
```typescript
{
  title: string
  batchId: string
  date: Date
  totalMarks: number
  duration?: string
  description?: string
  link?: string
  imageUrls?: string[]
}
```

#### `enterTestResults(testId, results)`
Enter test results for students.

**Parameters:**
```typescript
{
  testId: string
  results: Array<{
    studentId?: string
    leadId?: string
    marksObtained: number
  }>
}
```

## Error Handling

All API endpoints and server actions return errors in a consistent format:

**Success Response:**
```json
{
  "success": true,
  "data": { ... }
}
```

**Error Response:**
```json
{
  "success": false,
  "error": "Error message",
  "details": "Detailed error information"
}
```

### Common Error Codes

| Code | Description |
|------|-------------|
| 401 | Unauthorized - User not authenticated |
| 403 | Forbidden - User lacks required permissions |
| 404 | Not Found - Resource doesn't exist |
| 400 | Bad Request - Invalid input data |
| 500 | Internal Server Error - Unexpected error |

## Rate Limiting

Currently, there is no rate limiting implemented. For production deployments, consider implementing rate limiting on:
- Authentication endpoints
- Google Sheets sync endpoint
- Report generation endpoints

## Authentication & Authorization

### Role-Based Access Control

| Endpoint/Action | ADMIN | COUNSELOR | FACULTY | FEEMARKETING |
|-----------------|-------|-----------|---------|--------------|
| Lead Management | ✅ | ✅ | ❌ | ❌ |
| Student Conversion | ✅ | ✅ | ❌ | ❌ |
| Course Management | ✅ | ✅ | ❌ | ❌ |
| Batch Management | ✅ | ✅ | ✅ | ❌ |
| Attendance | ✅ | ❌ | ✅ | ❌ |
| Test Management | ✅ | ❌ | ✅ | ❌ |
| Payment Recording | ✅ | ❌ | ❌ | ✅ |
| Fee Reports | ✅ | ❌ | ❌ | ✅ |
| User Management | ✅ | ❌ | ❌ | ❌ |

### Session Management

- Sessions are JWT-based and stored in HTTP-only cookies
- Session duration: 30 days
- Sessions are validated on every protected route
- Middleware redirects unauthenticated users to `/login`

## Future API Endpoints

Planned for future releases:
- `/api/notifications` - Push notifications
- `/api/sms` - SMS integration
- `/api/email` - Email sending
- `/api/reports` - Custom report generation
- `/api/webhooks` - Webhook management
- `/api/exports` - Data export (CSV, Excel)

---

For implementation details, see the source code in `src/app/api/` and `src/actions/`.
