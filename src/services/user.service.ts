import { getDb } from "../database";
import { User, UserPublic, PaginatedResponse } from "../types";
import { UpdateUserInput, UpdateRoleInput, UpdateStatusInput } from "../schemas/user.schema";
import { AppError } from "../middleware/errorHandler";

function toPublicUser(user: User): UserPublic {
  const { password_hash, ...publicUser } = user;
  return publicUser;
}

export function listUsers(page: number = 1, limit: number = 20): PaginatedResponse<UserPublic> {
  const db = getDb();
  const offset = (page - 1) * limit;

  const { count } = db.prepare("SELECT COUNT(*) as count FROM users").get() as { count: number };
  const users = db.prepare("SELECT * FROM users ORDER BY created_at DESC LIMIT ? OFFSET ?").all(limit, offset) as User[];

  return {
    data: users.map(toPublicUser),
    pagination: {
      page,
      limit,
      total: count,
      total_pages: Math.ceil(count / limit),
    },
  };
}

export function getUserById(id: number): UserPublic {
  const db = getDb();
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as User | undefined;

  if (!user) {
    throw new AppError(404, "User not found");
  }

  return toPublicUser(user);
}

export function updateUser(id: number, input: UpdateUserInput): UserPublic {
  const db = getDb();
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as User | undefined;

  if (!user) {
    throw new AppError(404, "User not found");
  }

  if (input.email && input.email !== user.email) {
    const existing = db.prepare("SELECT id FROM users WHERE email = ? AND id != ?").get(input.email, id);
    if (existing) {
      throw new AppError(409, "Email already in use");
    }
  }

  const name = input.name ?? user.name;
  const email = input.email ?? user.email;

  db.prepare(
    "UPDATE users SET name = ?, email = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(name, email, id);

  return getUserById(id);
}

export function updateRole(id: number, input: UpdateRoleInput): UserPublic {
  const db = getDb();
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as User | undefined;

  if (!user) {
    throw new AppError(404, "User not found");
  }

  db.prepare(
    "UPDATE users SET role = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(input.role, id);

  return getUserById(id);
}

export function updateStatus(id: number, input: UpdateStatusInput): UserPublic {
  const db = getDb();
  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(id) as User | undefined;

  if (!user) {
    throw new AppError(404, "User not found");
  }

  db.prepare(
    "UPDATE users SET status = ?, updated_at = datetime('now') WHERE id = ?"
  ).run(input.status, id);

  return getUserById(id);
}
