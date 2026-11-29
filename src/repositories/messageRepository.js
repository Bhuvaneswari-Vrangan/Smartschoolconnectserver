import { Message } from '../models/Message.js';

export const messageRepository = {
  create: (data) => Message.create(data),
  findByTeacher: (teacherId) => Message.find({ teacher: teacherId }).sort({ createdAt: -1 }).limit(50),
  findForRecipient: (userId) =>
    Message.find({ recipients: userId }).populate('teacher', 'name').sort({ createdAt: -1 }).limit(50),
};
