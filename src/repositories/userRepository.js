import { User } from '../models/User.js';

export const userRepository = {
  create: (data) => User.create(data),
  findByEmail: (email) => User.findOne({ email: email.toLowerCase() }),
  findById: (id) => User.findById(id).populate('children', 'name grade'),
  findStudentsByEmails: (emails) => User.find({ role: 'student', email: { $in: emails.map((e) => e.toLowerCase()) } }),
  findStudentsByGrade: (grade) => User.find({ role: 'student', grade }),
  findParentsOfStudents: (studentIds) => User.find({ role: 'parent', children: { $in: studentIds } }),
  findByIds: (ids) => User.find({ _id: { $in: ids } }),
};
