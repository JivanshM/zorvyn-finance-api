import { getDb } from "../database";
import { FinancialRecord, PaginatedResponse, RecordFilters } from "../types";
import { CreateRecordInput, UpdateRecordInput } from "../schemas/record.schema";
import { AppError } from "../middleware/errorHandler";

export function createRecord(input: CreateRecordInput, userId: number): FinancialRecord {
  const db = getDb();

  const result = db.prepare(
    `INSERT INTO financial_records (amount, type, category, date, description, created_by)
     VALUES (?, ?, ?, ?, ?, ?)`
  ).run(input.amount, input.type, input.category, input.date, input.description || null, userId);

  return getRecordById(Number(result.lastInsertRowid));
}

export function getRecordById(id: number): FinancialRecord {
  const db = getDb();
  const record = db.prepare(
    "SELECT * FROM financial_records WHERE id = ? AND deleted_at IS NULL"
  ).get(id) as FinancialRecord | undefined;

  if (!record) {
    throw new AppError(404, "Record not found");
  }

  return record;
}

export function listRecords(
  page: number,
  limit: number,
  filters: RecordFilters
): PaginatedResponse<FinancialRecord> {
  const db = getDb();
  const offset = (page - 1) * limit;

  const conditions: string[] = ["deleted_at IS NULL"];
  const params: (string | number)[] = [];

  if (filters.type) {
    conditions.push("type = ?");
    params.push(filters.type);
  }

  if (filters.category) {
    conditions.push("category = ?");
    params.push(filters.category);
  }

  if (filters.date_from) {
    conditions.push("date >= ?");
    params.push(filters.date_from);
  }

  if (filters.date_to) {
    conditions.push("date <= ?");
    params.push(filters.date_to);
  }

  if (filters.search) {
    conditions.push("(description LIKE ? OR category LIKE ?)");
    const searchTerm = `%${filters.search}%`;
    params.push(searchTerm, searchTerm);
  }

  const where = conditions.join(" AND ");

  const { count } = db.prepare(
    `SELECT COUNT(*) as count FROM financial_records WHERE ${where}`
  ).get(...params) as { count: number };

  const records = db.prepare(
    `SELECT * FROM financial_records WHERE ${where} ORDER BY date DESC, created_at DESC LIMIT ? OFFSET ?`
  ).all(...params, limit, offset) as FinancialRecord[];

  return {
    data: records,
    pagination: {
      page,
      limit,
      total: count,
      total_pages: Math.ceil(count / limit),
    },
  };
}

export function updateRecord(id: number, input: UpdateRecordInput): FinancialRecord {
  const db = getDb();
  const record = getRecordById(id);

  const amount = input.amount ?? record.amount;
  const type = input.type ?? record.type;
  const category = input.category ?? record.category;
  const date = input.date ?? record.date;
  const description = input.description !== undefined ? input.description : record.description;

  db.prepare(
    `UPDATE financial_records
     SET amount = ?, type = ?, category = ?, date = ?, description = ?, updated_at = datetime('now')
     WHERE id = ?`
  ).run(amount, type, category, date, description, id);

  return getRecordById(id);
}

export function deleteRecord(id: number): void {
  const db = getDb();
  getRecordById(id); // throws if not found

  db.prepare(
    "UPDATE financial_records SET deleted_at = datetime('now'), updated_at = datetime('now') WHERE id = ?"
  ).run(id);
}

export function getCategories(): string[] {
  const db = getDb();
  const rows = db.prepare(
    "SELECT DISTINCT category FROM financial_records WHERE deleted_at IS NULL ORDER BY category"
  ).all() as { category: string }[];

  return rows.map((r) => r.category);
}
