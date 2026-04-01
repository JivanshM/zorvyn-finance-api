import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { getDb } from "../database";
import { config } from "../config";
import { User, UserPublic, JwtPayload } from "../types";
import { RegisterInput, LoginInput } from "../schemas/auth.schema";
import { AppError } from "../middleware/errorHandler";

function toPublicUser(user: User): UserPublic {
  const { password_hash, ...publicUser } = user;
  return publicUser;
}

export function register(input: RegisterInput): { user: UserPublic; token: string } {
  const db = getDb();

  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(input.email);
  if (existing) {
    throw new AppError(409, "Email already registered");
  }

  const hash = bcrypt.hashSync(input.password, 10);

  const result = db.prepare(
    "INSERT INTO users (email, password_hash, name) VALUES (?, ?, ?)"
  ).run(input.email, hash, input.name);

  const user = db.prepare("SELECT * FROM users WHERE id = ?").get(result.lastInsertRowid) as User;
  const token = generateToken(user);

  return { user: toPublicUser(user), token };
}

export function login(input: LoginInput): { user: UserPublic; token: string } {
  const db = getDb();

  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(input.email) as User | undefined;
  if (!user) {
    throw new AppError(401, "Invalid email or password");
  }

  if (user.status === "inactive") {
    throw new AppError(403, "Account is inactive");
  }

  const valid = bcrypt.compareSync(input.password, user.password_hash);
  if (!valid) {
    throw new AppError(401, "Invalid email or password");
  }

  const token = generateToken(user);
  return { user: toPublicUser(user), token };
}

function generateToken(user: User): string {
  const payload: JwtPayload = {
    userId: user.id,
    email: user.email,
    role: user.role,
  };

  return jwt.sign(payload, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  } as jwt.SignOptions);
}
