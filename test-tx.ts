import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());

import crypto from "crypto";

// --- Mock Database Engine (Low Level) ---

const uuid = () => `550e8400-e29b-41d4-a716-${Math.random().toString(16).slice(2, 14)}`;

class SchoolFinanceDB {
  public transactions: any[] = [
    { 
      id: "550e8400-e29b-41d4-a716-tx000", 
      ref_no: "REF-1000",
      date: "2024-04-19T08:00:00Z", 
      description: "Q2 Government Subvention", 
      category: "Revenue", 
      department: "Ministry", 
      amount: 450000.00, 
      status: "Verified",
      created_by: "system"
    },
    { 
      id: "550e8400-e29b-41d4-a716-tx001", 
      ref_no: "REF-1001",
      date: "2024-04-20T10:00:00Z", 
      description: "Standard Textbooks Purchase", 
      category: "Academics", 
      department: "Science", 
      amount: -12500.50, 
      status: "Verified",
      created_by: "user-001"
    }
  ];

  public users: any[] = [
    { id: "user-001", email: "admin@school.edu", password: "password123", name: "Head Auditor", role: "Admin", status: "Active" },
    { id: "user-002", email: "godwin@school.edu", password: "password123", name: "Godwin M.", role: "Accountant", status: "Active" }
  ];

  public config: any = {
    integrity_mode: "Strict",
    sync_frequency: 30,
    node_id: "AIS-KSSKEPQ7",
    encryption_standard: "AES-256-GCM"
  };

  public getHash(data: any) {
    return crypto.createHash('sha256').update(JSON.stringify(data)).digest('hex');
  }

  public insertTransaction(tx: any) {
    const newTx = {
      id: uuid(),
      ref_no: `REF-${Math.floor(1000 + Math.random() * 9000)}`,
      date: new Date().toISOString(),
      status: "Verified",
      ...tx
    };
    this.transactions.unshift(newTx);
    
    // Trigger Audit
    auditSystem.logEvent({
      actor_id: tx.created_by || "system-bot",
      actor_name: tx.actor_name || "System Bot",
      event_type: "INSERT",
      table_name: "transactions",
      record_id: newTx.id,
      new_values: newTx,
      severity: 'low'
    });
    
    return newTx;
  }

  public registerUser(userData: any) {
    const newUser = {
      id: uuid(),
      status: "Active",
      ...userData
    };
    this.users.push(newUser);
    
    auditSystem.logEvent({
      actor_id: "system",
      actor_name: "Auth Engine",
      event_type: "USER_REGISTRATION",
      table_name: "users",
      record_id: newUser.id,
      new_values: { email: newUser.email, role: newUser.role },
      severity: "medium"
    });
    return newUser;
  }

  public deleteUser(userId: string) {
    const userIndex = this.users.findIndex(u => u.id === userId);
    if (userIndex !== -1) {
      const deletedUser = this.users[userIndex];
      this.users.splice(userIndex, 1);
      
      auditSystem.logEvent({
        actor_id: "system",
        actor_name: "Auth Engine",
        event_type: "DELETE",
        table_name: "users",
        record_id: userId,
        new_values: { email: deletedUser.email, status: "DELETED" },
        severity: "high"
      });
      return true;
    }
    return false;
  }
}

class AuditDB {
  private lastHash: string = "00000000000000000000000000000000";
  public trail: any[] = [];

  constructor() {
    this.logEvent({
      actor_id: "system",
      actor_name: "Audit Engine",
      event_type: "SYSTEM",
      table_name: "system",
      record_id: "0000-0000",
      new_values: { message: "Audit Node Online" },
      severity: "low"
    });
  }

  public logEvent(event: any) {
    const auditEntry: any = {
      id: uuid(),
      timestamp: new Date().toISOString(),
      prev_hash: this.lastHash,
      ...event
    };
    
    // Generate Integrity Hash (SHA-256)
    auditEntry.hash = financeDB.getHash(auditEntry);
    this.lastHash = auditEntry.hash;

    this.trail.unshift(auditEntry);
    addLog('info', `AUDIT: ${event.event_type} [HASH: ${auditEntry.hash.slice(0,8)}]`, { recordId: event.record_id });
  }
}

// In-memory Audit Logs (Simulated Dev-only Logs)
const systemLogs: any[] = [];
const logLimit = 100;

function addLog(level: string, message: string, meta: any = {}) {
  const log = {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...meta
  };
  systemLogs.unshift(log);
  if (systemLogs.length > logLimit) systemLogs.pop();
  console.log(`[${level.toUpperCase()}] ${message}`);
}

const financeDB = new SchoolFinanceDB();
const auditSystem = new AuditDB();

// Logging Middleware
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    addLog('info', `API ${req.method} ${req.url}`, {
      status: res.statusCode,
      duration: `${duration}ms`,
      ip: req.ip
    });
  });
  next();
});

// --- API Routes ---

// 0. Authentication (DB Verified)
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  const user = financeDB.users.find(u => u.email === email && u.password === password);
  
  if (!user) {
    return res.status(401).json({ error: "Invalid credentials or node rejected signature." });
  }

  // Log successful login
  auditSystem.logEvent({
    actor_id: user.id,
    actor_name: user.name,
    event_type: "LOGIN",
    table_name: "users",
    record_id: user.id,
    new_values: { access: "granted", timestamp: new Date().toISOString() },
    severity: "low"
  });

  res.json({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role
  });
});

// Admin User Management
app.get("/db/finance/config", (req, res) => {
  res.json(financeDB.config);
});

app.get("/db/finance/transactions", (req, res) => {
  res.json(financeDB.transactions);
});

app.post("/api/admin/provision-user", (req, res) => {
  // Simple protection check (In a real app, this would check a JWT or session claim)
  const authHeader = req.get('X-Admin-Signature');
  if (authHeader !== 'AUTHORIZED_ADMIN_SESSION') {
    addLog('warn', `UNAUTHORIZED PROVISION ATTEMPT: ${req.ip}`);
    return res.status(403).json({ error: "Access Denied: Authentication Signature Required." });
  }

  const { email, password, name } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ error: "Missing required fields." });
  }

  const user = financeDB.registerUser(req.body);
  addLog('system', `USER_PROVISION: ${email} registered by Admin.`);
  res.json({ status: "SUCCESS", user });
});

app.delete("/db/finance/users/:id", (req, res) => {
  const { id } = req.params;
  console.log(`[DELETE REQUEST] Attempting to remove user with id: ${id}`);
  const success = financeDB.deleteUser(id);
  if (success) {
    console.log(`[DELETE SUCCESS] User ${id} removed.`);
    res.json({ status: "SUCCESS" });
  } else {
    console.warn(`[DELETE FAILURE] User ${id} not found.`);
    res.status(404).json({ error: "User not found" });
  }
});

app.post("/db/finance/transactions", (req, res) => {
  const tx = financeDB.insertTransaction(req.body);
  res.json({ status: "SUCCESS", transaction: tx });
});

app.get("/db/finance/users", (req, res) => {
  res.json(financeDB.users);
});

// 1. Immutable Ledger (EduAudit View)
app.get("/api/audit/ledger", (req, res) => {
  res.json(financeDB.transactions);
});

// 2. Mocking Transactions (Simulated App Logic)
app.post("/api/audit/transaction", (req, res) => {
  const { description, category, department, amount, user, userId } = req.body;
  
  if (!description || !amount || !user) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const newTx = financeDB.insertTransaction({
    description,
    category,
    department,
    amount: parseFloat(amount),
    created_by: userId || "user-001",
    actor_name: user
  });

  res.json(newTx);
});

// 3. Webhook Events
let webhookEvents: any[] = [
  { id: 1, type: "integrity_check", status: "success", message: "Nightly ledger hash verification complete.", timestamp: new Date().toISOString() },
  { id: 2, type: "transaction_received", status: "success", message: "External payment bridge: KSh 12,000 received for Science Dept.", timestamp: new Date(Date.now() - 3600000).toISOString() },
  { id: 3, type: "unauthorized_access", status: "alert", message: "Unauthorized probe detected on node AIS-D42.", timestamp: new Date(Date.now() - 7200000).toISOString() }
];

app.post("/api/webhooks/simulate", (req, res) => {
  const { type, message, user } = req.body;
  const newEvent = {
    id: Date.now(),
    type: type || "external_activity",
    status: "alert",
    message: message || "New external audit trigger detected.",
    timestamp: new Date().toISOString(),
    user: user || "System"
  };
  webhookEvents.unshift(newEvent);
  
  auditSystem.logEvent({
    actor_id: "system",
    actor_name: user || "System",
    event_type: "SYSTEM",
    table_name: "system",
    record_id: newEvent.id.toString(),
    new_values: { type: newEvent.type, message: newEvent.message },
    severity: "low"
  });

  res.json(newEvent);
});

app.get("/api/webhooks/events", (req, res) => {
  res.json(webhookEvents);
});

// 4. Audit Trail
app.get("/api/audit/trail", (req, res) => {
  res.json(auditSystem.trail);
});

// 5. Dev-Only Server Logs
app.get("/api/dev/logs", (req, res) => {
  res.json(systemLogs);
});

// JSON 404 Fallback for API routes (prevent HTML fallback)
app.all("/api/*", (req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.url} not found on EduAudit Node.` });
});

app.all("/db/*", (req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.url} not found on Finance Database.` });
});

// 4. Audit Documentation
const DOCS = `
# EduAudit Technical Documentation

## 1. System Overview
EduAudit is a financial transparency tool designed for schools. It integrates with a 
simulated "PostgreSQL" immutable database to ensure records cannot be tampered with.

## 2. Security Architecture
- **In-Memory Logging**: All system activity is logged server-side and exposed 
  via a developer-only endpoint.
- **Webhook Integrity**: Real-time notifications for system events and external hooks.
- **Immutable Ledger**: The financial data is served from a read-only state 
  defined in the server configuration.

## 3. API Reference
- GET /api/audit/ledger: Fetch the immutable records synced via webhooks.
- POST /api/webhooks/simulate: Simulate external financial triggers.
- GET /api/dev/logs: Restricted node system logs.
`;

app.get("/api/docs", (req, res) => {
  res.json({ content: DOCS });
});

// --- Vite Middleware ---

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`EduAudit Server running at http://localhost:${PORT}`);
    addLog('system', 'Audit System initialized.');

    // Background Simulation: Generate a random system event every 45-60 seconds
    setInterval(() => {
      const isTransaction = Math.random() > 0.4;
      if (isTransaction) {
        financeDB.insertTransaction({
          description: "Automated System Reconcilliation",
          category: "System",
          department: "Operations",
          amount: parseFloat((Math.random() * 5000 * (Math.random() > 0.5 ? 1 : -1)).toFixed(2)),
          created_by: "system",
          actor_name: "Database Bot"
        });
      } else {
        webhookEvents.unshift({
          id: Date.now(),
          type: "system_heartbeat",
          status: "success",
          message: "Database parity check: No inconsistencies found.",
          timestamp: new Date().toISOString(),
          user: "System"
        });
        auditSystem.logEvent({
          actor_id: "system",
          actor_name: "Audit Engine",
          event_type: "SYSTEM",
          table_name: "system",
          record_id: "HEARTBEAT",
          new_values: { message: "Database parity check: No inconsistencies found." },
          severity: 'low'
        });
      }
    }, 45000); // Slightly slower than fetch to show changes
  });
}

startServer();
