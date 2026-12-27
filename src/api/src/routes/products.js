const express = require("express");
const pool = require("../db/pool");
const requireAdminKey = require("../middleware/require-admin-key");
const {
  createProductSchema,
  stockAdjustmentSchema
} = require("../schemas/product");

const router = express.Router({ mergeParams: true });

// Public catalogue: only active products from this active store are exposed.
router.get("/", async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT
         p.id, p.sku, p.name, p.description, p.category,
         p.price::text AS price, s.currency,
         p.stock_quantity AS "stockQuantity",
         (p.is_available AND p.stock_quantity > 0) AS available
       FROM store_products p
       INNER JOIN stores s ON s.id = p.store_id
       WHERE s.slug = $1
         AND s.status = 'active'
         AND p.status = 'active'
       ORDER BY p.category NULLS LAST, p.name`,
      [req.params.slug]
    );

    return res.json({ data: result.rows });
  } catch (error) {
    return next(error);
  }
});

// Temporary local-development admin protection. Replace with store-owner
// authentication and per-store authorization before deployment.
router.post("/", requireAdminKey, async (req, res, next) => {
  const parsed = createProductSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      error: {
        code: "INVALID_PRODUCT",
        message: "The product details are invalid.",
        details: parsed.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message
        }))
      }
    });
  }

  const product = parsed.data;
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const storeResult = await client.query(
      "SELECT id FROM stores WHERE slug = $1 AND status = 'active' FOR SHARE",
      [req.params.slug]
    );

    if (storeResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        error: { code: "STORE_NOT_FOUND", message: "This active store could not be found." }
      });
    }

    const storeId = storeResult.rows[0].id;
    const inserted = await client.query(
      `INSERT INTO store_products
         (store_id, sku, name, description, category, price, stock_quantity, is_available)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, sku, name, description, category, price::text AS price,
                 stock_quantity AS "stockQuantity", is_available AS "isAvailable",
                 status, created_at`,
      [
        storeId,
        product.sku,
        product.name,
        product.description,
        product.category || null,
        product.price,
        product.stockQuantity,
        product.isAvailable
      ]
    );

    const created = inserted.rows[0];

    if (product.stockQuantity > 0) {
      await client.query(
        `INSERT INTO inventory_movements
           (store_id, product_id, quantity_change, quantity_after, reason)
         VALUES ($1, $2, $3, $3, 'Initial stock')`,
        [storeId, created.id, product.stockQuantity]
      );
    }

    await client.query("COMMIT");
    return res.status(201).json({ data: created });
  } catch (error) {
    await client.query("ROLLBACK");

    if (error.code === "23505") {
      return res.status(409).json({
        error: { code: "SKU_ALREADY_EXISTS", message: "That SKU already exists in this store." }
      });
    }

    return next(error);
  } finally {
    client.release();
  }
});

// Adjust stock using a transaction and row lock to prevent lost updates.
router.post("/:productId/adjustments", requireAdminKey, async (req, res, next) => {
  const parsed = stockAdjustmentSchema.safeParse(req.body);

  if (!parsed.success) {
    return res.status(400).json({
      error: {
        code: "INVALID_STOCK_ADJUSTMENT",
        message: "The stock adjustment is invalid.",
        details: parsed.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message
        }))
      }
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const currentResult = await client.query(
      `SELECT p.id, p.store_id, p.stock_quantity
       FROM store_products p
       INNER JOIN stores s ON s.id = p.store_id
       WHERE s.slug = $1 AND s.status = 'active'
         AND p.id = $2 AND p.status = 'active'
       FOR UPDATE OF p`,
      [req.params.slug, req.params.productId]
    );

    if (currentResult.rowCount === 0) {
      await client.query("ROLLBACK");
      return res.status(404).json({
        error: { code: "PRODUCT_NOT_FOUND", message: "This product could not be found in the store." }
      });
    }

    const current = currentResult.rows[0];
    const nextQuantity = current.stock_quantity + parsed.data.quantityChange;

    if (nextQuantity < 0) {
      await client.query("ROLLBACK");
      return res.status(409).json({
        error: {
          code: "INSUFFICIENT_STOCK",
          message: "This adjustment would make stock negative.",
          currentStock: current.stock_quantity
        }
      });
    }

    const updated = await client.query(
      `UPDATE store_products
       SET stock_quantity = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, sku, name, stock_quantity AS "stockQuantity"`,
      [nextQuantity, current.id]
    );

    const movement = await client.query(
      `INSERT INTO inventory_movements
         (store_id, product_id, quantity_change, quantity_after, reason)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, quantity_change AS "quantityChange",
                 quantity_after AS "quantityAfter", reason, created_at`,
      [
        current.store_id,
        current.id,
        parsed.data.quantityChange,
        nextQuantity,
        parsed.data.reason
      ]
    );

    await client.query("COMMIT");
    return res.json({ data: { product: updated.rows[0], movement: movement.rows[0] } });
  } catch (error) {
    await client.query("ROLLBACK");
    return next(error);
  } finally {
    client.release();
  }
});

module.exports = router;
