import { Router, Response } from "express";
import { authenticate } from "../middleware/auth";
import { requireRole, requireMinRole } from "../middleware/rbac";
import { validate } from "../middleware/validate";
import { createRecordSchema, updateRecordSchema, recordQuerySchema } from "../schemas/record.schema";
import * as recordService from "../services/record.service";
import { AuthRequest } from "../types";

const router = Router();

router.use(authenticate);

/**
 * @swagger
 * /api/records:
 *   post:
 *     summary: Create a financial record (Admin only)
 *     tags: [Records]
 *     security: [{ bearerAuth: [] }]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [amount, type, category, date]
 *             properties:
 *               amount: { type: number, minimum: 0.01 }
 *               type: { type: string, enum: [income, expense] }
 *               category: { type: string }
 *               date: { type: string, format: date }
 *               description: { type: string }
 *     responses:
 *       201: { description: Record created }
 */
router.post("/", requireRole("admin"), validate(createRecordSchema), (req: AuthRequest, res: Response) => {
  const record = recordService.createRecord(req.body, req.user!.userId);
  res.status(201).json(record);
});

/**
 * @swagger
 * /api/records:
 *   get:
 *     summary: List financial records with filters and pagination
 *     tags: [Records]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20, maximum: 100 }
 *       - in: query
 *         name: type
 *         schema: { type: string, enum: [income, expense] }
 *       - in: query
 *         name: category
 *         schema: { type: string }
 *       - in: query
 *         name: date_from
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: date_to
 *         schema: { type: string, format: date }
 *       - in: query
 *         name: search
 *         schema: { type: string }
 *     responses:
 *       200: { description: Paginated list of records }
 */
router.get("/", validate(recordQuerySchema, "query"), (req: AuthRequest, res: Response) => {
  const { page, limit, ...filters } = req.query as any;
  res.json(recordService.listRecords(page, limit, filters));
});

/**
 * @swagger
 * /api/records/categories:
 *   get:
 *     summary: List all unique categories
 *     tags: [Records]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: List of categories }
 */
router.get("/categories", (req: AuthRequest, res: Response) => {
  res.json(recordService.getCategories());
});

/**
 * @swagger
 * /api/records/{id}:
 *   get:
 *     summary: Get a single record by ID
 *     tags: [Records]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Record details }
 *       404: { description: Record not found }
 */
router.get("/:id", (req: AuthRequest, res: Response) => {
  const record = recordService.getRecordById(parseInt(req.params.id));
  res.json(record);
});

/**
 * @swagger
 * /api/records/{id}:
 *   patch:
 *     summary: Update a financial record (Admin only)
 *     tags: [Records]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               amount: { type: number }
 *               type: { type: string, enum: [income, expense] }
 *               category: { type: string }
 *               date: { type: string, format: date }
 *               description: { type: string }
 *     responses:
 *       200: { description: Record updated }
 */
router.patch("/:id", requireRole("admin"), validate(updateRecordSchema), (req: AuthRequest, res: Response) => {
  const record = recordService.updateRecord(parseInt(req.params.id), req.body);
  res.json(record);
});

/**
 * @swagger
 * /api/records/{id}:
 *   delete:
 *     summary: Soft delete a financial record (Admin only)
 *     tags: [Records]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       204: { description: Record deleted }
 */
router.delete("/:id", requireRole("admin"), (req: AuthRequest, res: Response) => {
  recordService.deleteRecord(parseInt(req.params.id));
  res.status(204).send();
});

export default router;
