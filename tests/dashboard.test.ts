import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import app from "../src/app";

let adminToken: string;
let analystToken: string;
let viewerToken: string;

beforeAll(async () => {
  const admin = await request(app)
    .post("/api/auth/login")
    .send({ email: "admin@zorvyn.com", password: "password123" });
  adminToken = admin.body.token;

  const analyst = await request(app)
    .post("/api/auth/login")
    .send({ email: "analyst@zorvyn.com", password: "password123" });
  analystToken = analyst.body.token;

  const viewer = await request(app)
    .post("/api/auth/register")
    .send({ email: "dashviewer@test.com", password: "password123", name: "Dash Viewer" });
  viewerToken = viewer.body.token;
});

describe("Dashboard API", () => {
  describe("GET /api/dashboard/summary", () => {
    it("should return summary for analyst", async () => {
      const res = await request(app)
        .get("/api/dashboard/summary")
        .set("Authorization", `Bearer ${analystToken}`);

      expect(res.status).toBe(200);
      expect(res.body.total_income).toBeDefined();
      expect(res.body.total_expenses).toBeDefined();
      expect(res.body.net_balance).toBeDefined();
      expect(res.body.record_count).toBeGreaterThan(0);
    });

    it("should return summary for admin", async () => {
      const res = await request(app)
        .get("/api/dashboard/summary")
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
    });

    it("should deny viewer access to summary", async () => {
      const res = await request(app)
        .get("/api/dashboard/summary")
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(403);
    });
  });

  describe("GET /api/dashboard/category-totals", () => {
    it("should return category totals for analyst", async () => {
      const res = await request(app)
        .get("/api/dashboard/category-totals")
        .set("Authorization", `Bearer ${analystToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      if (res.body.length > 0) {
        expect(res.body[0].category).toBeDefined();
        expect(res.body[0].total).toBeDefined();
      }
    });
  });

  describe("GET /api/dashboard/trends", () => {
    it("should return monthly trends", async () => {
      const res = await request(app)
        .get("/api/dashboard/trends?period=monthly")
        .set("Authorization", `Bearer ${analystToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
    });

    it("should return weekly trends", async () => {
      const res = await request(app)
        .get("/api/dashboard/trends?period=weekly")
        .set("Authorization", `Bearer ${analystToken}`);

      expect(res.status).toBe(200);
    });
  });

  describe("GET /api/dashboard/recent", () => {
    it("should allow viewer to see recent activity", async () => {
      const res = await request(app)
        .get("/api/dashboard/recent?limit=5")
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      expect(Array.isArray(res.body)).toBe(true);
      expect(res.body.length).toBeLessThanOrEqual(5);
    });
  });
});
