import bcrypt from "bcryptjs";
import { getDb } from "./database";

function seed() {
  const db = getDb();

  const userCount = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
  if (userCount.count > 0) {
    console.log("Database already has data. Skipping seed.");
    return;
  }

  const hash = bcrypt.hashSync("password123", 10);

  const insertUser = db.prepare(
    "INSERT INTO users (email, password_hash, name, role, status) VALUES (?, ?, ?, ?, ?)"
  );

  insertUser.run("admin@zorvyn.com", hash, "Admin User", "admin", "active");
  insertUser.run("analyst@zorvyn.com", hash, "Analyst User", "analyst", "active");
  insertUser.run("viewer@zorvyn.com", hash, "Viewer User", "viewer", "active");
  insertUser.run("inactive@zorvyn.com", hash, "Inactive User", "viewer", "inactive");

  console.log("Created 4 users (password: password123)");

  const insertRecord = db.prepare(
    "INSERT INTO financial_records (amount, type, category, date, description, created_by) VALUES (?, ?, ?, ?, ?, ?)"
  );

  const records = [
    [5000, "income", "Salary", "2026-03-01", "March salary payment"],
    [5000, "income", "Salary", "2026-02-01", "February salary payment"],
    [5000, "income", "Salary", "2026-01-01", "January salary payment"],
    [1200, "income", "Freelance", "2026-03-15", "Website redesign project"],
    [800, "income", "Freelance", "2026-02-20", "Logo design"],
    [3500, "income", "Consulting", "2026-03-10", "Q1 consulting engagement"],
    [2000, "income", "Investment", "2026-01-15", "Dividend payment"],
    [950, "income", "Sales", "2026-02-28", "Product sales revenue"],
    [1500, "expense", "Rent", "2026-03-01", "Office rent - March"],
    [1500, "expense", "Rent", "2026-02-01", "Office rent - February"],
    [1500, "expense", "Rent", "2026-01-01", "Office rent - January"],
    [250, "expense", "Utilities", "2026-03-05", "Electricity and internet"],
    [180, "expense", "Utilities", "2026-02-05", "Electricity and internet"],
    [2000, "expense", "Marketing", "2026-03-12", "Social media campaign"],
    [500, "expense", "Software", "2026-01-10", "Annual SaaS subscription"],
    [350, "expense", "Office Supplies", "2026-02-14", "Desk and chair"],
    [800, "expense", "Travel", "2026-03-20", "Client meeting travel"],
    [3000, "expense", "Payroll", "2026-03-01", "Contractor payment"],
    [3000, "expense", "Payroll", "2026-02-01", "Contractor payment"],
    [450, "expense", "Marketing", "2026-01-22", "Print advertising"],
  ];

  for (const r of records) {
    insertRecord.run(...r, 1);
  }

  console.log(`Created ${records.length} financial records`);
  console.log("Seed complete!");
}

seed();
