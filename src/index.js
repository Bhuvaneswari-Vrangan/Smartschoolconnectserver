import { app } from './app.js';
import { config } from './config/index.js';
import { connectDb } from './config/db.js';

connectDb()
  .then(() => app.listen(config.port, () => console.log(`API running on http://localhost:${config.port}`)))
  .catch((err) => {
    console.error('Failed to start:', err.message);
    process.exit(1);
  });
