export type UserRole = 'Admin' | 'Accountant' | 'Auditor' | 'Read-Only';

export interface UserSession {
  id: string;
  name: string;
  role: UserRole;
  email: string;
}

export interface Transaction {
  id: string; // UUID
  ref_no: string;
  date: string;
  description: string;
  category: string;
  department: string;
  amount: number;
  status: 'Verified' | 'Pending' | 'Rejected' | 'Approved';
  created_by: string; // Actor UUID
  approved_by?: string; // Actor UUID
}

export interface WebhookEvent {
  id: number;
  type: string;
  status: string;
  message: string;
  timestamp: string;
  user?: string;
}

export interface AuditLog {
  id: string; // UUID
  timestamp: string;
  hash: string;
  prev_hash: string;
  actor_id: string;
  actor_name: string;
  event_type: 'INSERT' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'SYSTEM' | 'USER_REGISTRATION';
  table_name: 'transactions' | 'users' | 'fee_balances' | 'system';
  record_id: string; // UUID of target row
  old_values?: any;
  new_values?: any;
  severity: 'low' | 'medium' | 'high';
}

export interface SystemLog {
  timestamp: string;
  level: string;
  message: string;
  status?: number;
  duration?: string;
  ip?: string;
}

