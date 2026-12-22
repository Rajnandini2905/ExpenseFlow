const dns = require('dns');
const mongoose = require('mongoose');

let listenersAttached = false;

function attachConnectionListeners() {
  if (listenersAttached) return;
  listenersAttached = true;

  mongoose.connection.on('error', (err) => {
    console.error('[MongoDB] Connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    console.warn('[MongoDB] Disconnected.');
  });
}

async function connectDatabase() {
  const uri = process.env.MONGO_URI;

  if (!uri || uri === 'YOUR_MONGODB_ATLAS_CONNECTION_STRING') {
    throw new Error(
      'MONGO_URI is missing or still set to the placeholder value. Please configure it in server/.env.'
    );
  }

  mongoose.set('strictQuery', true);
  attachConnectionListeners();

  try {
    const conn = await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
    });
    console.log(
      `[MongoDB] Connected successfully to database "${conn.connection.name}" on ${conn.connection.host}`
    );
    return conn;
  } catch (err) {
    // Some local networks/ISPs block _mongodb._tcp SRV DNS queries used by mongodb+srv://.
    // Retry once using public DNS servers (or switch to Atlas's standard mongodb:// URI).
    if (
      uri.startsWith('mongodb+srv://') &&
      (err.code === 'ECONNREFUSED' || String(err.message).includes('querySrv'))
    ) {
      console.warn(
        '[MongoDB] Local DNS refused SRV lookup. Retrying with public DNS resolvers...'
      );
      const fallbackServers = (process.env.DNS_SERVERS || '8.8.8.8,1.1.1.1')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      dns.setServers(fallbackServers);

      const conn = await mongoose.connect(uri, {
        serverSelectionTimeoutMS: 10000,
      });
      console.log(
        `[MongoDB] Connected successfully to database "${conn.connection.name}" on ${conn.connection.host}`
      );
      return conn;
    }

    throw err;
  }
}

async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
}

module.exports = {
  connectDatabase,
  disconnectDatabase,
};
