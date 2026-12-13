const { MongoClient } = require('mongodb');

// The connection is cached as a promise, not as the finished db: pages fire
// several API calls at once, and on a cold start each handler would otherwise
// see an empty cache and open its own MongoClient (and its own pool).
let dbPromise = null;

function connectToDatabase() {
  if (!dbPromise) {
    dbPromise = createConnection().catch((error) => {
      dbPromise = null; // let the next request retry instead of caching the failure
      throw error;
    });
  }
  return dbPromise;
}

async function createConnection() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not set');
  }

  const client = new MongoClient(uri, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
  });

  await client.connect();
  return client.db('portfolio');
}

module.exports = { connectToDatabase };
