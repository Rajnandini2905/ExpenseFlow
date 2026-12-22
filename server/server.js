require('dotenv').config();
const app = require('./app');
const { connectDatabase, disconnectDatabase } = require('./config/db');

const PORT = Number(process.env.PORT) || 5000;

let server;

async function startServer() {
  try {
    await connectDatabase();

    server = app.listen(PORT, () => {
      console.log(`ExpenseFlow API server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('[ExpenseFlow] Failed to start server:', err.message);
    process.exit(1);
  }
}

async function shutdown(signal) {
  console.log(`\n[ExpenseFlow] Received ${signal}. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  } else {
    await disconnectDatabase();
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
