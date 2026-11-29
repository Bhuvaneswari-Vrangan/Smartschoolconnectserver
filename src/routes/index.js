import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { authenticate, requireRole } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { authController, homeworkController, messageController, aiController } from '../controllers/index.js';
import * as s from '../schemas.js';

const router = Router();
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 50, message: { message: 'Too many attempts. Try again later.' } });
const aiLimiter = rateLimit({ windowMs: 60 * 1000, limit: 20, message: { message: 'Too many AI requests. Slow down a little.' } });

router.get('/health', (_req, res) => res.json({ ok: true }));

router.post('/auth/register', authLimiter, validate(s.registerSchema), authController.register);
router.post('/auth/login', authLimiter, validate(s.loginSchema), authController.login);
router.get('/auth/me', authenticate, authController.me);

router.use(authenticate);

router.get('/homework', homeworkController.list);
router.post('/homework', requireRole('teacher'), validate(s.homeworkSchema), homeworkController.create);
router.patch('/homework/:id', requireRole('teacher'), validate(s.homeworkUpdateSchema), homeworkController.update);
router.delete('/homework/:id', requireRole('teacher'), homeworkController.remove);
router.patch('/homework/:id/status', requireRole('student'), validate(s.statusSchema), homeworkController.setStatus);

router.get('/messages', messageController.list);
router.get('/messages/audience', requireRole('teacher'), messageController.audience);
router.post('/messages', requireRole('teacher'), validate(s.messageSchema), messageController.send);

router.get('/ai/providers', aiController.providers);
router.post('/ai/chat', aiLimiter, validate(s.chatSchema), aiController.chat);
router.post('/ai/rewrite', aiLimiter, requireRole('teacher'), validate(s.rewriteSchema), aiController.rewrite);
router.post('/ai/summarize-homework', aiLimiter, validate(s.summarizeSchema), aiController.summarize);

export default router;
