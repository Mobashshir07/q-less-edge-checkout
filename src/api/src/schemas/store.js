const { z } = require("zod");

const createStoreSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z.string()
    .trim()
    .toLowerCase()
    .min(2)
    .max(80)
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and single hyphens."),
  timezone: z.string().trim().min(1).max(64).default("Asia/Kolkata"),
  currency: z.string().trim().toUpperCase().length(3).default("INR")
}).strict();

module.exports = { createStoreSchema };
