import { Homework, Completion } from '../models/Homework.js';

export const homeworkRepository = {
  create: (data) => Homework.create(data),
  findById: (id) => Homework.findById(id),
  findByTeacher: (teacherId) => Homework.find({ teacher: teacherId }).sort({ dueDate: 1 }),
  findByGrades: (grades) => Homework.find({ grade: { $in: grades } }).populate('teacher', 'name').sort({ dueDate: 1 }),
  update: (id, data) => Homework.findByIdAndUpdate(id, data, { new: true, runValidators: true }),
  remove: async (id) => {
    await Completion.deleteMany({ homework: id });
    return Homework.findByIdAndDelete(id);
  },
  findCompletions: (homeworkIds, studentIds) =>
    Completion.find({ homework: { $in: homeworkIds }, student: { $in: studentIds } }),
  countCompletions: (homeworkIds) =>
    Completion.aggregate([
      { $match: { homework: { $in: homeworkIds } } },
      { $group: { _id: '$homework', count: { $sum: 1 } } },
    ]),
  markDone: (homework, student) =>
    Completion.findOneAndUpdate({ homework, student }, { completedAt: new Date() }, { upsert: true, new: true }),
  markPending: (homework, student) => Completion.deleteOne({ homework, student }),
};
