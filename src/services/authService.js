import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import { AppError } from '../utils/AppError.js';
import { userRepository } from '../repositories/userRepository.js';

const sign = (user) => jwt.sign({ id: user._id.toString(), role: user.role }, config.jwtSecret, { expiresIn: '7d' });

export const authService = {
  async register(input) {
    if (await userRepository.findByEmail(input.email)) {
      throw new AppError(409, 'An account with this email already exists. Try signing in.');
    }
    const base = {
      name: input.name,
      email: input.email,
      role: input.role,
      passwordHash: await bcrypt.hash(input.password, 10),
    };

    if (input.role === 'student') {
      base.grade = input.grade;
    } else if (input.role === 'teacher') {
      if (config.teacherSignupCode && input.teacherCode !== config.teacherSignupCode) {
        throw new AppError(403, 'Invalid teacher sign-up code. Ask your school administrator.');
      }
      base.grades = input.grades;
    } else {
      const emails = [...new Set(input.childEmails.map((e) => e.toLowerCase()))];
      const students = await userRepository.findStudentsByEmails(emails);
      const found = new Set(students.map((s) => s.email));
      const missing = emails.filter((e) => !found.has(e));
      if (missing.length) {
        throw new AppError(404, `No student account found for: ${missing.join(', ')}. Your child must register first.`);
      }
      base.children = students.map((s) => s._id);
    }

    const created = await userRepository.create(base);
    const user = await userRepository.findById(created._id);
    return { token: sign(user), user: user.toSafe() };
  },

  async login({ email, password }) {
    const user = await userRepository.findByEmail(email);
    const ok = user && (await bcrypt.compare(password, user.passwordHash));
    if (!ok) throw new AppError(401, 'Incorrect email or password.');
    const full = await userRepository.findById(user._id);
    return { token: sign(full), user: full.toSafe() };
  },
};
