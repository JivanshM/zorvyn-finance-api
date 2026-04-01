import { getDb } from "../database";
import { DashboardSummary, CategoryTotal, TrendData, FinancialRecord } from "../types";

export function getSummary(): DashboardSummary {
  const db = getDb();

  const result = db.prepare(`
    SELECT
      COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) as total_income,
      COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0) as total_expenses,
      COUNT(*) as record_count
    FROM financial_records
    WHERE deleted_at IS NULL
  `).get() as { total_income: number; total_expenses: number; record_count: number };

  return {
    total_income: Math.round(result.total_income * 100) / 100,
    total_expenses: Math.round(result.total_expenses * 100) / 100,
    net_balance: Math.round((result.total_income - result.total_expenses) * 100) / 100,
    record_count: result.record_count,
  };
}

export function getCategoryTotals(): CategoryTotal[] {
  const db = getDb();

  return db.prepare(`
    SELECT
      category,
      type,
      ROUND(SUM(amount), 2) as total,
      COUNT(*) as count
    FROM financial_records
    WHERE deleted_at IS NULL
    GROUP BY category, type
    ORDER BY total DESC
  `).all() as CategoryTotal[];
}

export function getTrends(period: "monthly" | "weekly" = "monthly"): TrendData[] {
  const db = getDb();

  const format = period === "monthly" ? "%Y-%m" : "%Y-W%W";

  return db.prepare(`
    SELECT
      strftime('${format}', date) as period,
      ROUND(COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0), 2) as income,
      ROUND(COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0), 2) as expenses,
      ROUND(COALESCE(SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END), 0) -
            COALESCE(SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END), 0), 2) as net
    FROM financial_records
    WHERE deleted_at IS NULL
    GROUP BY period
    ORDER BY period DESC
    LIMIT 12
  `).all() as TrendData[];
}

export function getRecentActivity(limit: number = 10): FinancialRecord[] {
  const db = getDb();

  return db.prepare(`
    SELECT * FROM financial_records
    WHERE deleted_at IS NULL
    ORDER BY created_at DESC
    LIMIT ?
  `).all(limit) as FinancialRecord[];
}
