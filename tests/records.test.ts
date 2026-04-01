import { describe, it, expect, beforeAll } from "vitest";
import request from "supertest";
import app from "../src/app";

let adminToken: string;
let viewerToken: string;

beforeAll(async () => {
  // Register admin - seeded admin from demo data
  const adminLogin = await request(app)
    .post("/api/auth/login")
    .send({ email: "admin@zorvyn.com", password: "password123" });
  adminToken = adminLogin.body.token;

  // Register a viewer
  const viewerReg = await request(app)
    .post("/api/auth/register")
    .send({ email: "recordviewer@test.com", password: "password123", name: "Record Viewer" });
  viewerToken = viewerReg.body.token;
});

describe("Records API", () => {
  let recordId: number;

  describe("POST /api/records", () => {
    it("should allow admin to create a record", async () => {
      const res = await request(app)
        .post("/api/records")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({
          amount: 1500.50,
          type: "income",
          category: "Consulting",
          date: "2026-03-15",
          description: "Test consulting income",
        });

      expect(res.status).toBe(201);
      expect(res.body.amount).toBe(1500.5);
      expect(res.body.type).toBe("income");
      recordId = res.body.id;
    });

    it("should reject viewer from creating records", async () => {
      const res = await request(app)
        .post("/api/records")
        .set("Authorization", `Bearer ${viewerToken}`)
        .send({
          amount: 100,
          type: "expense",
          category: "Test",
          date: "2026-03-15",
        });

      expect(res.status).toBe(403);
    });

    it("should validate record input", async () => {
      const res = await request(app)
        .post("/api/records")
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ amount: -100, type: "invalid" });

      expect(res.status).toBe(400);
    });
  });

  describe("GET /api/records", () => {
    it("should list records with pagination", async () => {
      const res = await request(app)
        .get("/api/records?page=1&limit=5")
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      expect(res.body.data).toBeDefined();
      expect(res.body.pagination.limit).toBe(5);
    });

    it("should filter by type", async () => {
      const res = await request(app)
        .get("/api/records?type=income")
        .set("Authorization", `Bearer ${viewerToken}`);

      expect(res.status).toBe(200);
      res.body.data.forEach((r: any) => expect(r.type).toBe("income"));
    });

    it("should require authentication", async () => {
      const res = await request(app).get("/api/records");
      expect(res.status).toBe(401);
    });
  });

  describe("PATCH /api/records/:id", () => {
    it("should allow admin to update a record", async () => {
      const res = await request(app)
        .patch(`/api/records/${recordId}`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send({ amount: 2000 });

      expect(res.status).toBe(200);
      expect(res.body.amount).toBe(2000);
    });

    it("should reject viewer from updating", async () => {
      const res = await request(app)
        .patch(`/api/records/${recordId}`)
        .set("Authorization", `Bearer ${viewerToken}`)
        .send({ amount: 9999 });

      expect(res.status).toBe(403);
    });
  });

  describe("DELETE /api/records/:id", () => {
    it("should soft delete a record (admin)", async () => {
      const res = await request(app)
        .delete(`/api/records/${recordId}`)
        .set("Authorization", `Bearer ${adminToken}`);

      expect(res.status).toBe(204);

      // Should not appear in listing
      const listing = await request(app)
        .get("/api/records")
        .set("Authorization", `Bearer ${adminToken}`);

      const found = listing.body.data.find((r: any) => r.id === recordId);
      expect(found).toBeUndefined();
    });
  });
});
