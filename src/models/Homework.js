import mongoose from 'mongoose';

const homeworkSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    subject: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    grade: { type: String, required: true, index: true },
    dueDate: { type: Date, required: true },
    allowStudentComplete: { type: Boolean, default: true },
    teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  },
  { timestamps: true }
);

export const Homework = mongoose.model('Homework', homeworkSchema);

const completionSchema = new mongoose.Schema(
  {
    homework: { type: mongoose.Schema.Types.ObjectId, ref: 'Homework', required: true },
    student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    completedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);
completionSchema.index({ homework: 1, student: 1 }, { unique: true });

export const Completion = mongoose.model('Completion', completionSchema);
