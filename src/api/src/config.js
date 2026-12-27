require("dotenv").config();

const config = {
  nodeEnv: process.env.NODE_ENV || "development",
  port: Number(process.env.PORT || 4000),
  databaseUrl: process.env.DATABASE_URL,
  adminApiKey: process.env.ADMIN_API_KEY
};

if (!Number.isInteger(config.port) || config.port < 1 || config.port > 65535) {
  throw new Error("PORT must be a valid TCP port.");
}

if (!config.databaseUrl) {
  throw new Error("DATABASE_URL is required.");
}

if (!config.adminApiKey || config.adminApiKey.length < 24) {
  throw new Error("ADMIN_API_KEY must contain at least 24 characters.");
}

module.exports = config;
