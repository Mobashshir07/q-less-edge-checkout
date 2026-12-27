const test = require("node:test");
const assert = require("node:assert/strict");
const { createStoreSchema } = require("../src/schemas/store");

test("accepts a valid store and applies defaults", () => {
  const result = createStoreSchema.safeParse({
    name: "Green Basket",
    slug: "green-basket"
  });

  assert.equal(result.success, true);
  assert.equal(result.data.timezone, "Asia/Kolkata");
  assert.equal(result.data.currency, "INR");
});

test("normalizes slug and currency", () => {
  const result = createStoreSchema.safeParse({
    name: "Corner Mart",
    slug: "CORNER-MART",
    currency: "inr"
  });

  assert.equal(result.success, true);
  assert.equal(result.data.slug, "corner-mart");
  assert.equal(result.data.currency, "INR");
});

test("rejects a slug containing spaces", () => {
  const result = createStoreSchema.safeParse({
    name: "Corner Mart",
    slug: "corner mart"
  });

  assert.equal(result.success, false);
});

test("rejects unexpected fields", () => {
  const result = createStoreSchema.safeParse({
    name: "Corner Mart",
    slug: "corner-mart",
    isAdmin: true
  });

  assert.equal(result.success, false);
});
