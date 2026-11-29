import { z } from 'zod';

const email = z.string().trim().toLowerCase().email('Enter a valid email');
const password = z.string().min(8, 'Use at least 8 characters').max(72);
const grade = z.string().trim().regex(/^(1[0-2]|[1-9])$/, 'Grade must be 1–12');

export const loginSchema = z.object({ email, password: z.string().min(1, 'Enter your password') });

export const registerSchema = z.discriminatedUnion('role', [
  z.object({ role: z.literal('student'), name: z.string().trim().min(2).max(80), email, password, grade }),
  z.object({
    role: z.literal('teacher'),
    name: z.string().trim().min(2).max(80),
    email,
    password,
    grades: z.array(grade).min(1, 'Pick at least one grade'),
    teacherCode: z.string().optional(),
  }),
  z.object({
    role: z.literal('parent'),
    name: z.string().trim().min(2).max(80),
    email,
    password,
    childEmails: z.array(email).min(1, 'Add your child\'s school email').max(6),
  }),
]);

export const homeworkSchema = z.object({
  title: z.string().trim().min(2).max(120),
  subject: z.string().trim().min(2).max(60),
  description: z.string().trim().max(1000).optional().default(''),
  grade,
  dueDate: z.coerce.date(),
  allowStudentComplete: z.boolean().optional().default(true),
});
export const homeworkUpdateSchema = homeworkSchema.partial();
export const statusSchema = z.object({ status: z.enum(['done', 'pending']) });

export const messageSchema = z.object({
  subject: z.string().trim().min(2).max(120),
  body: z.string().trim().min(5).max(3000),
  grade,
  includeStudents: z.boolean().optional().default(false),
  aiAssisted: z.boolean().optional().default(false),
});

const provider = z.enum(['gemini', 'nemotron']);
export const chatSchema = z.object({
  provider,
  question: z.string().trim().min(1).max(1000),
  history: z
    .array(z.object({ role: z.enum(['user', 'assistant']), content: z.string().max(2000) }))
    .max(10)
    .optional()
    .default([]),
});
export const rewriteSchema = z.object({
  provider,
  draft: z.string().trim().min(5).max(3000),
  tone: z.enum(['friendly', 'formal', 'concise']).optional().default('friendly'),
});
export const summarizeSchema = z.object({ provider });
