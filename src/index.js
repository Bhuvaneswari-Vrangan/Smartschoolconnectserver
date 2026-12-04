import { app } from './app.js';
import { config } from './config/index.js';
import { connectDb } from './config/db.js';

let dbPromise = null;

function ensureDb() {
  if (!dbPromise) {
    dbPromise = connectDb().catch((err) => {
      dbPromise = null; // allow a retry on the next request
      throw err;
    });
  }
  return dbPromise;
}

// Used by Vercel: connect to the DB once, then hand the request to Express
export default async function handler(req, res) {
  // Restore the original path sent by the Vercel rewrite
  const url = new URL(req.url, 'http://localhost');
  const originalPath = url.searchParams.get('__path');
  if (originalPath !== null) {
    url.searchParams.delete('__path');
    const cleanPath = originalPath.replace(/^\/+/, '').replace(/^api\//, '');
    req.url = '/api/' + cleanPath + url.search;
  }

  try {
    await ensureDb();
    return app(req, res);
  } catch (err) {
    console.error('DB connection failed:', err.message);
    return res.status(500).json({ message: 'Database connection failed' });
  }
}

// Used only on your computer
if (!process.env.VERCEL) {
  ensureDb()
    .then(() => app.listen(config.port, () => console.log(`API running on http://localhost:${config.port}`)))
    .catch((err) => {
      console.error('Failed to start:', err.message);
      process.exit(1);
    });
}