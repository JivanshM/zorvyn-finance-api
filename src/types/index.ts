import { Request } from "express";

export type Role = "viewer" | "analyst" | "admin";
export type UserStatus = "active" | "inactive";
export type RecordType = "income" | "expense";

export interface User {
  id: number;
  email: string;
  password_hash: string;
  name: string;
  role: Role;
  status: UserStatus;
  created_at: string;
  updated_at: string;
}

export interface UserPublic {
  id: number;
  email: string;
  name: string;
  role: Role;
  status: UserStatus;
  created_at: string;
  updated_at: string;
}

export interface FinancialRecord {
  id: number;
  amount: number;
  type: RecordType;
  category: string;
  date: string;
  description: string | null;
  created_by: number;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface JwtPayload {
  userId: number;
  email: string;
  role: Role;
}

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

export interface PaginationParams {
  page: number;
  limit: number;
}

export interface RecordFilters {
  type?: RecordType;
  category?: string;
  date_from?: string;
  date_to?: string;
  search?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    total_pages: number;
  };
}

export interface DashboardSummary {
  total_income: number;
  total_expenses: number;
  net_balance: number;
  record_count: number;
}

export interface CategoryTotal {
  category: string;
  type: RecordType;
  total: number;
  count: number;
}

export interface TrendData {
  period: string;
  income: number;
  expenses: number;
  net: number;
}
