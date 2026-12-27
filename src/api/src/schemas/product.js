const { z } = require("zod");

const createProductSchema = z.object({
  sku: z.string().trim().toUpperCase().min(1).max(64)
    .regex(/^[A-Z0-9][A-Z0-9._-]*$/, "Use letters, numbers, dots, underscores or hyphens."),
  name: z.string().trim().min(2).max(160),
  description: z.string().trim().max(2000).optional().default(""),
  category: z.string().trim().min(1).max(80).optional().default(""),
  price: z.coerce.number().finite().min(0).max(9999999999.99),
  stockQuantity: z.coerce.number().int().min(0).max(2147483647).default(0),
  isAvailable: z.boolean().default(true)
}).strict();

const stockAdjustmentSchema = z.object({
  quantityChange: z.number().int().min(-2147483647).max(2147483647).refine(
    (value) => value !== 0,
    "Quantity change must not be zero."
  ),
  reason: z.string().trim().min(3).max(250)
}).strict();

module.exports = { createProductSchema, stockAdjustmentSchema };
