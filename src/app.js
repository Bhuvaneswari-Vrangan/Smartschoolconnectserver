import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config/index.js';
import routes from './routes/index.js';
import { errorHandler, notFound } from './middleware/error.js';

export const app = express();
app.use(helmet());
app.use(cors({ origin: config.clientOrigin.split(',') }));
app.use(express.json({ limit: '100kb' }));
app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);
app.get('/', (req, res) => res.json({ status: 'ok', message: 'Smart School Connect API' }));
app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

export default app;