import { Router, Response } from "express";
import { authenticate } from "../middleware/auth";
import { requireRole } from "../middleware/rbac";
import { validate } from "../middleware/validate";
import { updateUserSchema, updateRoleSchema, updateStatusSchema } from "../schemas/user.schema";
import * as userService from "../services/user.service";
import { AuthRequest } from "../types";

const router = Router();

router.use(authenticate);

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: List all users (Admin only)
 *     tags: [Users]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20 }
 *     responses:
 *       200: { description: Paginated list of users }
 */
router.get("/", requireRole("admin"), (req: AuthRequest, res: Response) => {
  const page = parseInt(req.query.page as string) || 1;
  const limit = parseInt(req.query.limit as string) || 20;
  res.json(userService.listUsers(page, limit));
});

/**
 * @swagger
 * /api/users/me:
 *   get:
 *     summary: Get current user profile
 *     tags: [Users]
 *     security: [{ bearerAuth: [] }]
 *     responses:
 *       200: { description: Current user profile }
 */
router.get("/me", (req: AuthRequest, res: Response) => {
  const user = userService.getUserById(req.user!.userId);
  res.json(user);
});

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: Get user by ID (Admin only)
 *     tags: [Users]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     responses:
 *       200: { description: User details }
 *       404: { description: User not found }
 */
router.get("/:id", requireRole("admin"), (req: AuthRequest, res: Response) => {
  const user = userService.getUserById(parseInt(req.params.id));
  res.json(user);
});

/**
 * @swagger
 * /api/users/{id}:
 *   patch:
 *     summary: Update user details (Admin only)
 *     tags: [Users]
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
 *               name: { type: string }
 *               email: { type: string, format: email }
 *     responses:
 *       200: { description: User updated }
 */
router.patch("/:id", requireRole("admin"), validate(updateUserSchema), (req: AuthRequest, res: Response) => {
  const user = userService.updateUser(parseInt(req.params.id), req.body);
  res.json(user);
});

/**
 * @swagger
 * /api/users/{id}/role:
 *   patch:
 *     summary: Update user role (Admin only)
 *     tags: [Users]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [role]
 *             properties:
 *               role: { type: string, enum: [viewer, analyst, admin] }
 *     responses:
 *       200: { description: Role updated }
 */
router.patch("/:id/role", requireRole("admin"), validate(updateRoleSchema), (req: AuthRequest, res: Response) => {
  const user = userService.updateRole(parseInt(req.params.id), req.body);
  res.json(user);
});

/**
 * @swagger
 * /api/users/{id}/status:
 *   patch:
 *     summary: Update user status (Admin only)
 *     tags: [Users]
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: integer }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status: { type: string, enum: [active, inactive] }
 *     responses:
 *       200: { description: Status updated }
 */
router.patch("/:id/status", requireRole("admin"), validate(updateStatusSchema), (req: AuthRequest, res: Response) => {
  const user = userService.updateStatus(parseInt(req.params.id), req.body);
  res.json(user);
});

export default router;
