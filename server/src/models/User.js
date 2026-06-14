const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Auto-increment counter for student ID
const CounterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 }
});
const Counter = mongoose.model('Counter', CounterSchema);

const UserSchema = new mongoose.Schema({
  studentId: { type: String, unique: true, sparse: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  username: { type: String, required: true, unique: true, trim: true },
  passwordHash: { type: String, required: true },
  fullName: { type: String, required: true, trim: true },
  role: { type: String, enum: ['STUDENT', 'FACULTY', 'ADMIN'], required: true },
  phone: { type: String, default: null },
  avatarUrl: { type: String, default: null },
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date, default: null },
}, { timestamps: true });

// Single combined pre-save hook
UserSchema.pre('save', async function () {
  // Auto-generate studentId
  if (this.isNew && this.role === 'STUDENT' && !this.studentId) {
    let counter = await Counter.findByIdAndUpdate(
      'student_id',
      { $inc: { seq: 1 } },
      { new: true, upsert: true }
    );
    if (counter.seq < 101) {
      counter = await Counter.findByIdAndUpdate('student_id', { seq: 101 }, { new: true });
    }
    this.studentId = counter.seq.toString();
  }

  // Hash password if modified
  if (this.isModified('passwordHash')) {
    this.passwordHash = await bcrypt.hash(this.passwordHash, 12);
  }
});

UserSchema.methods.comparePassword = async function (password) {
  return bcrypt.compare(password, this.passwordHash);
};

module.exports = mongoose.model('User', UserSchema);
module.exports.Counter = Counter;
