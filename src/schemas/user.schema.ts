import { z } from "zod";

export const updateUserSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  email: z.string().email().optional(),
});

export const updateRoleSchema = z.object({
  role: z.enum(["viewer", "analyst", "admin"]),
});

export const updateStatusSchema = z.object({
  status: z.enum(["active", "inactive"]),
});

export type UpdateUserInput = z.infer<typeof updateUserSchema>;
export type UpdateRoleInput = z.infer<typeof updateRoleSchema>;
export type UpdateStatusInput = z.infer<typeof updateStatusSchema>;
