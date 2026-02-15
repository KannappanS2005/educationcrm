# Security Policy

## Supported Versions

We release patches for security vulnerabilities for the following versions:

| Version | Supported          |
| ------- | ------------------ |
| 0.1.x   | :white_check_mark: |

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues.**

Instead, please report them via email to your designated security contact or repository owner. You should receive a response within 48 hours.

Please include the following information:

- Type of vulnerability
- Full paths of source file(s) related to the vulnerability
- The location of the affected source code (tag/branch/commit or direct URL)
- Step-by-step instructions to reproduce the issue
- Proof-of-concept or exploit code (if possible)
- Impact of the vulnerability, including how an attacker might exploit it

## Security Best Practices

When using EduFlow, please follow these security best practices:

### Environment Variables
- Never commit `.env` files to version control
- Use strong, randomly generated values for `NEXTAUTH_SECRET`
- Rotate credentials regularly
- Use environment-specific variables (development, staging, production)

### Database Security
- Use strong database passwords
- Enable SSL/TLS for database connections in production
- Limit database access to trusted networks
- Regular database backups
- Use read-only replicas for reporting features

### Authentication
- Change all default passwords immediately after installation
- Enforce strong password policies
- Implement rate limiting on login attempts
- Use HTTPS in production
- Set secure cookie flags

### Google Sheets Integration
- Service account should have minimal necessary permissions
- Only share sheets with the service account email
- Regularly audit service account access
- Use separate service accounts for dev/staging/production

### API Security
- Validate all input data
- Implement proper authorization checks
- Use CSRF protection
- Rate limit API endpoints
- Sanitize user input to prevent XSS

### File Uploads
- Validate file types and sizes
- Scan uploaded files for malware
- Store files outside of web root
- Use signed URLs for file access

### Monitoring
- Enable error tracking (Sentry, etc.)
- Monitor for suspicious activity
- Set up alerts for failed login attempts
- Regular security audits
- Keep dependencies up to date

## Known Security Considerations

### Google Service Account JSON
The `service-account.json` file contains sensitive credentials and should:
- Never be committed to version control
- Be stored securely in production environments
- Have strictly limited permissions
- Be rotated periodically

### Session Management
- Sessions are stored in JWT tokens encrypted with NEXTAUTH_SECRET
- Ensure NEXTAUTH_SECRET is at least 32 characters
- Use secure cookies in production (automatic with HTTPS)

### Database Access
- Use Prisma Client for all database operations
- Never construct raw SQL from user input
- Use parameterized queries
- Implement proper error handling

## Disclosure Policy

When we receive a security bug report, we will:

1. Confirm the problem and determine affected versions
2. Audit code to find similar problems
3. Prepare fixes for all supported versions
4. Release new versions and announce the vulnerability

## Comments on this Policy

If you have suggestions on how this process could be improved, please submit a pull request.

---

**Last Updated:** February 2026
