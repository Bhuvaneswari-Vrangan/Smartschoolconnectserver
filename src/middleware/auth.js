import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import { AppError } from '../utils/AppError.js';
import { userRepository } from '../repositories/userRepository.js';

export async function authenticate(req, _res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) throw new AppError(401, 'Please sign in to continue.');
    let payload;
    try {
      payload = jwt.verify(token, config.jwtSecret);
    } 
     catch (error) {
  console.log("LOGIN ERROR:", error);
  res.status(500).json({ message: error.message, fullError: error.toString() });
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
  roles.includes(req.user.role) ? next() : next(new AppError(403, 'You do not have permission to do that.'));
