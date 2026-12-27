const app = require("./app");
const config = require("./config");
const pool = require("./db/pool");

const server = app.listen(config.port, () => {
  console.log(`Q-LESS API listening on port ${config.port}`);
});

async function shutdown(signal) {
  console.log(`${signal} received. Shutting down...`);

  server.close(async () => {
    await pool.end();
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
