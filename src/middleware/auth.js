import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import { AppError } from '../utils/AppError.js';
import { userRepository } from '../repositories/userRepository.js';

// Routes that must work without a token
const PUBLIC_ROUTES = /\/auth\/(login|register|signup)\/?$/;

export async function authenticate(req, _res, next) {
  try {
    const path = req.originalUrl.split('?')[0];
    if (PUBLIC_ROUTES.test(path)) return next();

    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
if (!token) throw new AppError(401, `DEBUG-1: ${req.method} ${req.originalUrl}`);

    let payload;
    try {
      payload = jwt.verify(token, config.jwtSecret);
    } catch {
      throw new AppError(401, 'Your session has expired. Please sign in again.');
    }

    const user = await userRepository.findById(payload.id);
    if (!user) throw new AppError(401, 'Account no longer exists.');

    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

export const requireRole = (...roles) => (req, _res, next) =>
  roles.includes(req.user?.role)
    ? next()
    : next(new AppError(403, 'You do not have permission to do that.'));