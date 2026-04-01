import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import app from "../src/app";

let adminToken: string;
let viewerToken: string;

beforeAll(async () => {
  const admin = await request(app)
    .post("/api/auth/login")
    .send({ email: "admin@zorvyn.com", password: "password123" });
  adminToken = admin.body.token;

  const viewer = await request(app)
    .post("/api/auth/register")
    .send({ email: "usrviewer@test.com", password: "password123", name: "User Viewer" });
  viewerToken = viewer.body.token;
});

describe("Users API", () => {
  describe("GET /api/users/me", () => {
    it("should return current user profile", async () => {
      const res = await request(app)
        .get("/api/users/me")
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.email).toBe("usrviewer@test.com");
      expect(res.body.password_hash).toBeUndefined();
    });
  });

  describe("GET /api/users", () => {
    it("should allow admin to list users", async () => {
      const res = await request(app)
        .get("/api/users")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toBeDefined();
      expect(res.body.pagination).toBeDefined();
    });

    it("should deny viewer from listing users", async () => {
      const res = await request(app)
        .get("/api/users")
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(403);
    });
  });

  describe("PATCH /api/users/:id/role", () => {
    it("should allow admin to change roles", async () => {
      // Get viewer's ID
      const me = await request(app)
        .get("/api/users/me")
        .set("Authorization", `Bearer ${viewerToken}`);

      const res = await request(app)
        .patch(`/api/users/${me.body.id}/role`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ role: "analyst" });

      expect(res.status).toBe(200);
      expect(res.body.role).toBe("analyst");
    });
  });

  describe("PATCH /api/users/:id/status", () => {
    it("should allow admin to deactivate a user", async () => {
      // Register a throwaway user
      const reg = await request(app)
        .post("/api/auth/register")
        .send({ email: "deactivate@test.com", password: "password123", name: "Deactivate Me" });

      const res = await request(app)
        .patch(`/api/users/${reg.body.user.id}/status`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ status: "inactive" });

      expect(res.status).toBe(200);
      expect(res.body.status).toBe("inactive");

      // Inactive user should not be able to login
      const login = await request(app)
        .post("/api/auth/login")
        .send({ email: "deactivate@test.com", password: "password123" });

      expect(login.status).toBe(403);
    });
  });
});
