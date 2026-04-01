import Database from "better-sqlite3";
import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import { config } from "./config";

let db: Database.Database;

export function getDb(): Database.Database {
  if (db) return db;

  if (config.isVercel) {
    db = new Database(":memory:");
  } else {
    const dir = path.dirname(config.dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    db = new Database(config.dbPath);
  }

  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  runMigrations(db);

  if (config.isVercel) {
    seedDemoData(db);
  }

  return db;
}

function runMigrations(db: Database.Database): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'viewer' CHECK(role IN ('viewer', 'analyst', 'admin')),
      status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'inactive')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS financial_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      amount REAL NOT NULL CHECK(amount > 0),
      type TEXT NOT NULL CHECK(type IN ('income', 'expense')),
      category TEXT NOT NULL,
      date TEXT NOT NULL,
      description TEXT,
      created_by INTEGER NOT NULL REFERENCES users(id),
      deleted_at TEXT DEFAULT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_records_type ON financial_records(type);
    CREATE INDEX IF NOT EXISTS idx_records_category ON financial_records(category);
    CREATE INDEX IF NOT EXISTS idx_records_date ON financial_records(date);
    CREATE INDEX IF NOT EXISTS idx_records_created_by ON financial_records(created_by);
    CREATE INDEX IF NOT EXISTS idx_records_deleted_at ON financial_records(deleted_at);
    CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
    CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
  `);
}

function seedDemoData(db: Database.Database): void {
  const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
  if (userCount.count > 0) return;

  const hash = bcrypt.hashSync("password123", 10);

  const insertUser = db.prepare(
    "INSERT INTO users (email, password_hash, name, role, status) VALUES (?, ?, ?, ?, ?)"
  );

  insertUser.run("admin@zorvyn.com", hash, "Admin User", "admin", "active");
  insertUser.run("analyst@zorvyn.com", hash, "Analyst User", "analyst", "active");
  insertUser.run("viewer@zorvyn.com", hash, "Viewer User", "viewer", "active");

  const insertRecord = db.prepare(
    "INSERT INTO financial_records (amount, type, category, date, description, created_by) VALUES (?, ?, ?, ?, ?, ?)"
  );

  const categories = {
    income: ["Salary", "Freelance", "Investment", "Sales", "Consulting"],
    expense: ["Rent", "Utilities", "Marketing", "Payroll", "Software", "Travel", "Office Supplies"],
  };

  const now = new Date();
  for (let i = 0; i < 60; i++) {
    const date = new Date(now);
    date.setDate(date.getDate() - Math.floor(Math.random() * 180));
    const type = Math.random() > 0.4 ? "income" : "expense";
    const cats = categories[type];
    const category = cats[Math.floor(Math.random() * cats.length)];
    const amount = type === "income"
      ? Math.round((Math.random() * 9000 + 1000) * 100) / 100
      : Math.round((Math.random() * 3000 + 100) * 100) / 100;

    insertRecord.run(
      amount,
      type,
      category,
      date.toISOString().split("T")[0],
      `${type === "income" ? "Revenue" : "Payment"} - ${category}`,
      1
    );
  }
}

export function closeDb(): void {
  if (db) {
    db.close();
  }
}
