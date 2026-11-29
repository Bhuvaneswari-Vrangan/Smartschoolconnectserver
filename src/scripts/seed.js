import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDb } from '../config/db.js';
import { User } from '../models/User.js';
import { Homework, Completion } from '../models/Homework.js';
import { Message } from '../models/Message.js';

await connectDb();
await Promise.all([User.deleteMany({}), Homework.deleteMany({}), Completion.deleteMany({}), Message.deleteMany({})]);

const passwordHash = await bcrypt.hash('Password123!', 10);
const day = 86400000;
const at = (d) => new Date(Date.now() + d * day);

const teacher = await User.create({ name: 'Ms. Taylor', email: 'teacher@school.com', passwordHash, role: 'teacher', grades: ['8'] });
const alex = await User.create({ name: 'Alex Morgan', email: 'student@school.com', passwordHash, role: 'student', grade: '8' });
const sam = await User.create({ name: 'Sam Lee', email: 'sam@school.com', passwordHash, role: 'student', grade: '8' });
await User.create({ name: 'Jordan Morgan', email: 'parent@school.com', passwordHash, role: 'parent', children: [alex._id] });
const parent2 = await User.create({ name: 'Riley Lee', email: 'riley@school.com', passwordHash, role: 'parent', children: [sam._id] });

const [math, english, science] = await Homework.create([
  { title: 'Fractions worksheet', subject: 'Math', description: 'Complete questions 1-20 on page 54.', grade: '8', dueDate: at(0), teacher: teacher._id },
  { title: 'Persuasive essay', subject: 'English', description: '300 words on a topic of your choice.', grade: '8', dueDate: at(3), teacher: teacher._id },
  { title: 'Chapter 4 quiz', subject: 'Science', description: 'Photosynthesis review quiz.', grade: '8', dueDate: at(-1), teacher: teacher._id },
  { title: 'History timeline', subject: 'History', description: 'Draw a timeline of the Industrial Revolution.', grade: '8', dueDate: at(6), teacher: teacher._id },
]);
await Completion.create({ homework: science._id, student: alex._id });

await Message.create({
  teacher: teacher._id,
  subject: 'Bring your notebook',
  body: 'Please bring your notebook tomorrow. We will start the new unit.',
  grade: '8',
  recipients: [alex._id, sam._id, parent2._id],
  parentCount: 2,
  studentCount: 2,
});

console.log('Seeded. All accounts use password: Password123!');
console.log('teacher@school.com | student@school.com | parent@school.com');
await mongoose.disconnect();
