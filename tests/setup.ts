import { beforeAll, afterAll } from "vitest";

// Ensure we use in-memory database for tests
process.env.VERCEL = "1";
process.env.JWT_SECRET = "test-secret";

beforeAll(() => {
  // Database is initialized on import
});

afterAll(() => {
  // Clean up
});
