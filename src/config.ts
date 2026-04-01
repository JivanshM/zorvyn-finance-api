import path from "path";

export const config = {
  port: parseInt(process.env.PORT || "3000", 10),
  jwtSecret: process.env.JWT_SECRET || "dev-secret-change-in-production",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "24h",
  dbPath: process.env.DB_PATH || path.join(__dirname, "..", "data", "finance.db"),
  isProduction: process.env.NODE_ENV === "production",
  isVercel: !!process.env.VERCEL,
  cronSecret: process.env.CRON_SECRET || "",
  rateLimit: {
    windowMs: 15 * 60 * 1000,
    max: 100,
  },
};
