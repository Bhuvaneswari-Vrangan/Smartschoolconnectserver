import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config/index.js';
import routes from './routes/index.js';
import { errorHandler, notFound } from './middleware/error.js';

export const app = express();
app.set('trust proxy', 1)

const allowed = config.clientOrigin.split(',').map((s) => s.trim());
// Replace "smart-school-connect" with your actual Vercel project name
const vercelPreview = /^https:\/\/smartschoolconnect[a-z0-9-]*\.vercel\.app$/;

app.use(helmet());
app.use(
  cors({
    origin: (origin, cb) => {
      // no origin = curl/Postman/server-to-server
      if (!origin || allowed.includes(origin) || vercelPreview.test(origin)) {
        return cb(null, true);
      }
      cb(null, false);
    },
  })
);
app.use(express.json({ limit: '100kb' }));

app.get('/', (req, res) => res.json({ status: 'ok', message: 'Smart School Connect API' }));
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

export default app;