import { z } from "zod";

export const LoginInput = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const RegisterInput = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(1),
  tenantName: z.string().min(1),
});

export const ProductInput = z.object({
  sku: z.string().min(1),
  barcode: z.string().optional(),
  name: z.string().min(1),
  description: z.string().optional(),
  categoryId: z.number().int().optional(),
});

export type LoginInput = z.infer<typeof LoginInput>;
export type RegisterInput = z.infer<typeof RegisterInput>;
export type ProductInput = z.infer<typeof ProductInput>;
