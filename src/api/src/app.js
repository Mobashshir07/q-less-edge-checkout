const express = require("express");
const storesRouter = require("./routes/stores");
const productsRouter = require("./routes/products");

const app = express();

app.disable("x-powered-by");
app.use(express.json({ limit: "32kb" }));

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "q-less-api" });
});

app.use("/api/stores", storesRouter);
app.use("/api/stores/:slug/products", productsRouter);

app.use((error, _req, res, _next) => {
  console.error(error);

  res.status(500).json({
    error: {
      code: "INTERNAL_SERVER_ERROR",
      message: "An unexpected server error occurred."
    }
  });
});

module.exports = app;
