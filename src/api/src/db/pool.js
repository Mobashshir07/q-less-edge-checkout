const { Pool } = require("pg");
const config = require("../config");

const pool = new Pool({
  connectionString: config.databaseUrl,
  // In production, configure TLS according to the database provider.
  ssl: config.nodeEnv === "production" ? { rejectUnauthorized: true } : false
});

pool.on("error", (error) => {
  // An idle client error should be visible to operators, not silently ignored.
  console.error("Unexpected PostgreSQL pool error:", error);
});

module.exports = pool;
