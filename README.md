# Trustlink Financials — Branch & Transaction Management System

This is a browser-based **prototype/MVP**, designed to demonstrate the workflow before connecting it to a real secure backend.

## Run it
Open `index.html` in a modern browser.

Prototype login:
- ID: `admin@trustlink.local`
- Password: `admin123`

## Included
- Admin login screen
- Dashboard
- Branch management
- Employee management
- Transaction recording
- TNM, Airtel Money and bank provider categories
- Transaction IDs
- Searchable transaction history
- Daily branch reconciliation
- Shortage/overage calculation
- Audit log
- Browser local storage for demo data

## Important
This prototype stores data in the browser's local storage. **Do not use it for real customer money or production financial records.** A production version needs a secure server/database, real authentication, role-based access control, encryption, backups, server-side audit logs, validation, HTTPS, monitoring, and provider/API integration where officially permitted.

## Recommended production architecture
Frontend: React/Next.js or another maintained web framework
Backend: Node.js/NestJS, Django, or Laravel
Database: PostgreSQL
Authentication: secure session/OIDC-based authentication + MFA for administrators
Hosting: reputable cloud provider with encrypted backups and monitoring

The prototype's screens and workflow can be used as the functional specification for a developer.
