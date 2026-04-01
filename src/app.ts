import express from "express";
import cors from "cors";
import swaggerUi from "swagger-ui-express";
import { globalLimiter } from "./middleware/rateLimiter";
import { errorHandler } from "./middleware/errorHandler";
import authRoutes from "./routes/auth.routes";
import userRoutes from "./routes/user.routes";
import recordRoutes from "./routes/record.routes";
import dashboardRoutes from "./routes/dashboard.routes";
import { getDb } from "./database";
import { openApiSpec } from "./openapi";

const app = express();

// Initialize database
getDb();

// Global middleware
app.use(cors());
app.use(express.json());
app.use(globalLimiter);

// Swagger documentation
const swaggerOptions = {
  customCssUrl: "https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14/swagger-ui.css",
  customJs: [
    "https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14/swagger-ui-bundle.js",
    "https://cdn.jsdelivr.net/npm/swagger-ui-dist@5.17.14/swagger-ui-standalone-preset.js",
  ],
};
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(openApiSpec, swaggerOptions));
app.get("/api/docs.json", (_req, res) => res.json(openApiSpec));

// Health check
app.get("/", (_req, res) => {
  res.json({
    name: "Zorvyn Finance Dashboard API",
    version: "1.0.0",
    status: "healthy",
    docs: "/api/docs",
    endpoints: {
      auth: "/api/auth",
      users: "/api/users",
      records: "/api/records",
      dashboard: "/api/dashboard",
    },
  });
});

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/records", recordRoutes);
app.use("/api/dashboard", dashboardRoutes);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

// Error handler
app.use(errorHandler);

export default app;
