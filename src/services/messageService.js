import { AppError } from '../utils/AppError.js';
import { userRepository } from '../repositories/userRepository.js';
import { messageRepository } from '../repositories/messageRepository.js';

const toDto = (m, extra = {}) => ({
  id: m._id.toString(),
  subject: m.subject,
  body: m.body,
  grade: m.grade,
  parentCount: m.parentCount,
  studentCount: m.studentCount,
  aiAssisted: m.aiAssisted,
  createdAt: m.createdAt,
  fromName: m.teacher?.name,
  ...extra,
});

async function resolveAudience(teacher, grade) {
  if (!teacher.grades.includes(grade)) throw new AppError(403, `You are not assigned to Grade ${grade}.`);
  const students = await userRepository.findStudentsByGrade(grade);
  const parents = students.length ? await userRepository.findParentsOfStudents(students.map((s) => s._id)) : [];
  return { students, parents };
}

export const messageService = {
  async audience(teacher, grade) {
    const { students, parents } = await resolveAudience(teacher, grade);
    return { students: students.length, parents: parents.length };
  },

  async send(teacher, input) {
    const { students, parents } = await resolveAudience(teacher, input.grade);
    if (!parents.length && !(input.includeStudents && students.length)) {
      throw new AppError(400, `No linked parents found in Grade ${input.grade}.`);
    }
    const recipients = [...parents, ...(input.includeStudents ? students : [])].map((u) => u._id);
    const saved = await messageRepository.create({
      teacher: teacher._id,
      subject: input.subject,
      body: input.body,
      grade: input.grade,
      recipients,
      parentCount: parents.length,
      studentCount: input.includeStudents ? students.length : 0,
      aiAssisted: input.aiAssisted,
    });
    return toDto(saved);
  },

  async list(user) {
    if (user.role === 'teacher') return (await messageRepository.findByTeacher(user._id)).map((m) => toDto(m));
    return (await messageRepository.findForRecipient(user._id)).map((m) => toDto(m));
  },
};
