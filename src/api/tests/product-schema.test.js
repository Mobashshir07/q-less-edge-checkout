const test = require("node:test");
const assert = require("node:assert/strict");
const {
  createProductSchema,
  stockAdjustmentSchema
} = require("../src/schemas/product");

test("accepts a product and applies stock defaults", () => {
  const result = createProductSchema.safeParse({
    sku: "milk-001",
    name: "Full Cream Milk",
    price: "68"
  });

  assert.equal(result.success, true);
  assert.equal(result.data.sku, "MILK-001");
  assert.equal(result.data.price, 68);
  assert.equal(result.data.stockQuantity, 0);
  assert.equal(result.data.isAvailable, true);
});

test("normalizes SKU and accepts an opening stock quantity", () => {
  const result = createProductSchema.safeParse({
    sku: " rice_5kg ",
    name: "Rice 5 kg",
    price: 320,
    stockQuantity: 12
  });

  assert.equal(result.success, true);
  assert.equal(result.data.sku, "RICE_5KG");
  assert.equal(result.data.stockQuantity, 12);
});

test("rejects a negative price and negative opening stock", () => {
  assert.equal(createProductSchema.safeParse({
    sku: "SOAP-1",
    name: "Bath Soap",
    price: -10
  }).success, false);

  assert.equal(createProductSchema.safeParse({
    sku: "SOAP-1",
    name: "Bath Soap",
    price: 25,
    stockQuantity: -1
  }).success, false);
});

test("rejects unexpected product fields", () => {
  const result = createProductSchema.safeParse({
    sku: "SOAP-1",
    name: "Bath Soap",
    price: 25,
    storeId: "attacker-controlled"
  });

  assert.equal(result.success, false);
});

test("accepts a non-zero stock adjustment with a reason", () => {
  const result = stockAdjustmentSchema.safeParse({
    quantityChange: -2,
    reason: "Damaged items removed"
  });

  assert.equal(result.success, true);
});

test("rejects zero stock adjustments and missing reasons", () => {
  assert.equal(stockAdjustmentSchema.safeParse({
    quantityChange: 0,
    reason: "Count correction"
  }).success, false);

  assert.equal(stockAdjustmentSchema.safeParse({
    quantityChange: 3
  }).success, false);
});
