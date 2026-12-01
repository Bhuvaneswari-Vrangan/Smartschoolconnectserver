import { ZodError } from 'zod';

export function notFound(_req, res) {
  res.status(404).json({ message: 'Route not found.' });
}

export function errorHandler(err, _req, res, _next) {
  if (err instanceof ZodError) {
    const first = err.issues[0];
    return res.status(400).json({
      message: first ? `${first.path.join('.') || 'Input'}: ${first.message}` : 'Invalid input.',
      issues: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
    });
  }
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid id.' });
  if (err.code === 11000) return res.status(409).json({ message: 'That record already exists.' });
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 500 ? 'Something went wrong on the server.' : err.message });
}
export function errorHandler(err, req, res, next) {
  console.error('[API ERROR]', req.method, req.originalUrl, err);
  // ...your existing response code
}