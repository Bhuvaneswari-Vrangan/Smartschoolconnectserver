import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['student', 'teacher', 'parent'], required: true },
    grade: { type: String, trim: true }, // students: their grade, e.g. "8"
    grades: [{ type: String, trim: true }], // teachers: grades they teach
    children: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // parents: linked students
  },
  { timestamps: true }
);

userSchema.methods.toSafe = function () {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    role: this.role,
    grade: this.grade,
    grades: this.grades,
    children: (this.children || []).map((c) => (c._id ? { id: c._id.toString(), name: c.name, grade: c.grade } : c.toString())),
  };
};

export const User = mongoose.model('User', userSchema);
