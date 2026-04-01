import { Router, Response } from "express";
import { authenticate } from "../middleware/auth";
import { requireMinRole } from "../middleware/rbac";
import * as dashboardService from "../services/dashboard.service";
import { AuthRequest } from "../types";

const router = Router();

router.use(authenticate);

/**
 * @swagger
 * /api/dashboard/summary:
 *   get:
 *     summary: Get financial summary (Analyst+ access)
 *     tags: [Dashboard]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200:
 *         description: Financial summary
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 total_income: { type: number }
 *                 total_expenses: { type: number }
 *                 net_balance: { type: number }
 *                 record_count: { type: integer }
 */
router.get("/summary", requireMinRole("analyst"), (_req: AuthRequest, res: Response) => {
  res.json(dashboardService.getSummary());
});

/**
 * @swagger
 * /api/dashboard/category-totals:
 *   get:
 *     summary: Get totals grouped by category (Analyst+ access)
 *     tags: [Dashboard]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Category-wise totals }
 */
router.get("/category-totals", requireMinRole("analyst"), (_req: AuthRequest, res: Response) => {
  res.json(dashboardService.getCategoryTotals());
});

/**
 * @swagger
 * /api/dashboard/trends:
 *   get:
 *     summary: Get income/expense trends (Analyst+ access)
 *     tags: [Dashboard]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: period
 *         schema: { type: string, enum: [monthly, weekly], default: monthly }
 *     responses:
 *       200: { description: Monthly or weekly trends }
 */
router.get("/trends", requireMinRole("analyst"), (req: AuthRequest, res: Response) => {
  const period = (req.query.period as string) === "weekly" ? "weekly" : "monthly";
  res.json(dashboardService.getTrends(period));
});

/**
 * @swagger
 * /api/dashboard/recent:
 *   get:
 *     summary: Get recent activity (all authenticated users)
 *     tags: [Dashboard]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10, maximum: 50 }
 *     responses:
 *       200: { description: Recent financial records }
 */
router.get("/recent", (_req: AuthRequest, res: Response) => {
  const limit = Math.min(parseInt(_req.query.limit as string) || 10, 50);
  res.json(dashboardService.getRecentActivity(limit));
});

export default router;
