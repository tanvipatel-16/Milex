const { config, validateRequiredEnv } = require('./config/env');
const { pool } = require('./config/db');
const { createApp } = require('./app');

function startServer() {
  validateRequiredEnv();
  const app = createApp();

  const server = app.listen(config.port, () => {
    console.log(
      `[server] Milex Construction API listening on port ${config.port} (${config.nodeEnv})`
    );
  });

  const shutdown = (signal) => {
    console.log(`[server] Received ${signal}. Closing server gracefully...`);
    server.close(() => {
      pool
        .end()
        .then(() => process.exit(0))
        .catch(() => process.exit(1));
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  return server;
}

if (require.main === module) {
  startServer();
}

module.exports = { startServer };
