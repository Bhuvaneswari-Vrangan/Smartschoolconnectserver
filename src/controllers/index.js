import { asyncHandler } from '../utils/AppError.js';
import { authService } from '../services/authService.js';
import { homeworkService } from '../services/homeworkService.js';
import { messageService } from '../services/messageService.js';
import { aiService } from '../services/aiService.js';

export const authController = {
  register: asyncHandler(async (req, res) => res.status(201).json(await authService.register(req.body))),
  login: asyncHandler(async (req, res) => res.json(await authService.login(req.body))),
  me: (req, res) => res.json({ user: req.user.toSafe() }),
};

export const homeworkController = {
  list: asyncHandler(async (req, res) => res.json(await homeworkService.list(req.user, req.query))),
  create: asyncHandler(async (req, res) => res.status(201).json(await homeworkService.create(req.user, req.body))),
  update: asyncHandler(async (req, res) => res.json(await homeworkService.update(req.user, req.params.id, req.body))),
  remove: asyncHandler(async (req, res) => {
    await homeworkService.remove(req.user, req.params.id);
    res.status(204).end();
  }),
  setStatus: asyncHandler(async (req, res) => res.json(await homeworkService.setStatus(req.user, req.params.id, req.body.status))),
};

export const messageController = {
  list: asyncHandler(async (req, res) => res.json(await messageService.list(req.user))),
  send: asyncHandler(async (req, res) => res.status(201).json(await messageService.send(req.user, req.body))),
  audience: asyncHandler(async (req, res) => res.json(await messageService.audience(req.user, String(req.query.grade || '')))),
};

export const aiController = {
  providers: (_req, res) => res.json(aiService.providers()),
  chat: asyncHandler(async (req, res) => res.json(await aiService.chat(req.user, req.body))),
  rewrite: asyncHandler(async (req, res) => res.json(await aiService.rewrite(req.user, req.body))),
  summarize: asyncHandler(async (req, res) => res.json(await aiService.summarizeHomework(req.user, req.body))),
};
