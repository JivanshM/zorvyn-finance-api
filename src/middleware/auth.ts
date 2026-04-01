import { Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config";
import { AuthRequest, JwtPayload } from "../types";
import { getDb } from "../database";
import { User } from "../types";

export function authenticate(req: AuthRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    res.status(401).json({ error: "Authentication required" });
    return;
  }

  const token = header.slice(7);

  try {
    const payload = jwt.verify(token, config.jwtSecret) as JwtPayload;

    const db = getDb();
    const user = db.prepare("SELECT id, status FROM users WHERE id = ?").get(payload.userId) as Pick<User, "id" | "status"> | undefined;

    if (!user || user.status === "inactive") {
      res.status(401).json({ error: "Account is inactive or does not exist" });
      return;
    }

    req.user = payload;
    next();
  } catch {
    res.status(401).json({ error: "Invalid or expired token" });
  }
}
