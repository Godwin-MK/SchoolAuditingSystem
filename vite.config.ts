# EduAudit Production-Grade Auditing System

This project is a high-integrity auditing mirror designed to provide real-time transparency and immutability for school financial databases.

## 🚀 Quick Start (Local Testing)

### 1. Prerequisites
- Node.js (v18+)
- npm

### 2. Installation
```bash
npm install
```

### 3. Start the Environment
```bash
npm run dev
```
The app will be available at `http://localhost:3000`.

---

## 🧪 Testing Scenarios

### A. Authentication & RBAC (Role-Based Access Control)
The system no longer uses a manual "Category" selection. It verifies your role from the database.

**Default Credentials:**
- **Admin**: `admin@school.edu` / `password123`
- **Accountant**: `godwin@school.edu` / `password123`

1. Login as `admin@school.edu`.
2. Navigate to **Admin Console** (only visible to Admins).
3. Enroll a new "Auditor" user.
4. Logout and login with the new credentials.

### B. Distributed Database Testing (Postman)
To test the "Passive Auditor" architecture, you can insert data directly into the simulated source database.

**Endpoint**: `POST http://localhost:3000/db/finance/transactions`
**Payload**:
```json
{
  "description": "External Payment Test",
  "category": "Academics",
  "department": "IT",
  "amount": 5000,
  "created_by": "External_API_Bot"
}
```
1. Send the POST request via Postman.
2. Go to the **Source DB** page in the UI to see the raw record instantly.
3. Go to the **Event Stream** page. Every 30s, the mirror polls the source.
4. Click the new record in the Event Stream to verify the **Cryptographic Hash** and deep details.

### C. Cryptographic Chain Integrity
Each audit log now contains a `hash` and a `prev_hash` (simulating a blockchain).
1. Go to **Event Stream**.
2. Click any row.
3. Note the `Payload Snapshot` and `Hash Signature`. 
4. This ensures that even if a developer modifies the database manually, the audit chain would have a "broken link" (simulated by the strict hashing logic in `server.ts`).

---

## 🛠 Features
- **Passive Monitoring**: Zero performance impact on the primary production database.
- **Cryptographic Hashing**: SHA-256 integrity chain for all audit events.
- **Detail Protocol View**: Click any audit event to see exact JSON payloads.
- **Node Topology**: View and configure node parameters in the **Config** section.
