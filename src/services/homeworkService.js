import { AppError } from '../utils/AppError.js';
import { homeworkRepository as repo } from '../repositories/homeworkRepository.js';

const toDto = (hw, extra = {}) => ({
  id: hw._id.toString(),
  title: hw.title,
  subject: hw.subject,
  description: hw.description,
  grade: hw.grade,
  dueDate: hw.dueDate,
  allowStudentComplete: hw.allowStudentComplete,
  teacherName: hw.teacher?.name,
  ...extra,
});

function assertTeachesGrade(user, grade) {
  if (!user.grades.includes(grade)) throw new AppError(403, `You are not assigned to Grade ${grade}.`);
}

export const homeworkService = {
  async list(user, { status } = {}) {
    let items;

    if (user.role === 'teacher') {
      const list = await repo.findByTeacher(user._id);
      const counts = await repo.countCompletions(list.map((h) => h._id));
      const map = new Map(counts.map((c) => [c._id.toString(), c.count]));
      items = list.map((h) => toDto(h, { completedCount: map.get(h._id.toString()) || 0 }));
      return items;
    }

    // student sees own grade; parent sees each linked child's grade
    const students = user.role === 'student' ? [user] : user.children;
    const grades = [...new Set(students.map((s) => s.grade))];
    const list = await repo.findByGrades(grades);
    const completions = await repo.findCompletions(
      list.map((h) => h._id),
      students.map((s) => s._id)
    );
    const done = new Set(completions.map((c) => `${c.homework}:${c.student}`));

    items = [];
    for (const s of students) {
      for (const h of list.filter((x) => x.grade === s.grade)) {
        const isDone = done.has(`${h._id}:${s._id}`);
        items.push(
          toDto(h, {
            status: isDone ? 'done' : 'pending',
            studentId: s._id.toString(),
            studentName: s.name,
          })
        );
      }
    }
    if (status === 'pending' || status === 'done') items = items.filter((i) => i.status === status);
    return items;
  },

  async create(user, input) {
    assertTeachesGrade(user, input.grade);
    const hw = await repo.create({ ...input, teacher: user._id });
    return toDto(hw, { completedCount: 0 });
  },

  async update(user, id, input) {
    const hw = await repo.findById(id);
    if (!hw || hw.teacher.toString() !== user._id.toString()) throw new AppError(404, 'Homework not found.');
    if (input.grade) assertTeachesGrade(user, input.grade);
    return toDto(await repo.update(id, input));
  },

  async remove(user, id) {
    const hw = await repo.findById(id);
    if (!hw || hw.teacher.toString() !== user._id.toString()) throw new AppError(404, 'Homework not found.');
    await repo.remove(id);
  },

  async setStatus(user, id, status) {
    const hw = await repo.findById(id);
    if (!hw || hw.grade !== user.grade) throw new AppError(404, 'Homework not found.');
    if (!hw.allowStudentComplete) throw new AppError(403, 'Your teacher marks this task, not you.');
    if (status === 'done') await repo.markDone(hw._id, user._id);
    else await repo.markPending(hw._id, user._id);
    return { id, status };
  },
};
