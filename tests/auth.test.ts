import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app";

describe("Auth API", () => {
  describe("POST /api/auth/register", () => {
    it("should register a new user", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ email: "test@example.com", password: "password123", name: "Test User" });

      expect(res.status).toBe(201);
      expect(res.body.user.email).toBe("test@example.com");
      expect(res.body.user.role).toBe("viewer");
      expect(res.body.token).toBeDefined();
      expect(res.body.user.password_hash).toBeUndefined();
    });

    it("should reject duplicate email", async () => {
      await request(app)
        .post("/api/auth/register")
        .send({ email: "dup@example.com", password: "password123", name: "User 1" });

      const res = await request(app)
        .post("/api/auth/register")
        .send({ email: "dup@example.com", password: "password123", name: "User 2" });

      expect(res.status).toBe(409);
    });

    it("should validate input", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .send({ email: "bad-email", password: "short" });

      expect(res.status).toBe(400);
      expect(res.body.details).toBeDefined();
    });
  });

  describe("POST /api/auth/login", () => {
    it("should login with valid credentials", async () => {
      // First register
      await request(app)
        .post("/api/auth/register")
        .send({ email: "login@example.com", password: "password123", name: "Login User" });

      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "login@example.com", password: "password123" });

      expect(res.status).toBe(200);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.email).toBe("login@example.com");
    });

    it("should reject invalid password", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "login@example.com", password: "wrongpassword" });

      expect(res.status).toBe(401);
    });

    it("should reject non-existent email", async () => {
      const res = await request(app)
        .post("/api/auth/login")
        .send({ email: "nope@example.com", password: "password123" });

      expect(res.status).toBe(401);
    });
  });
});
