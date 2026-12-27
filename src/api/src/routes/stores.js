const express = require("express");
const pool = require("../db/pool");
const requireAdminKey = require("../middleware/require-admin-key");
const { createStoreSchema } = require("../schemas/store");

const router = express.Router();

// Store creation is restricted to an administrative operation.
// Customer-facing registration must never be allowed to create tenants.
router.post("/", requireAdminKey, async (req, res, next) => {
  const parsed = createStoreSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      error: {
        code: "INVALID_STORE",
        message: "The store details are invalid.",
        details: parsed.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message
        }))
      }
    });
  }

  const { name, slug, timezone, currency } = parsed.data;

  try {
    const result = await pool.query(
      `INSERT INTO stores (name, slug, timezone, currency)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, slug, timezone, currency, status, created_at`,
      [name, slug, timezone, currency]
    );

    const store = result.rows[0];

    return res.status(201).json({
      data: {
        ...store,
        // The QR code should encode this storefront path, not private store data.
        storefrontPath: `/s/${store.slug}`
      }
    });
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({
        error: {
          code: "STORE_SLUG_TAKEN",
          message: "That store URL is already in use."
        }
      });
    }

    return next(error);
  }
});

// This public lookup is intentionally limited to storefront-safe fields.
router.get("/:slug/public", async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT name, slug, timezone, currency
       FROM stores
       WHERE slug = $1 AND status = 'active'`,
      [req.params.slug]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({
        error: {
          code: "STORE_NOT_FOUND",
          message: "This store could not be found."
        }
      });
    }

    return res.json({ data: result.rows[0] });
  } catch (error) {
    return next(error);
  }
});

module.exports = router;
