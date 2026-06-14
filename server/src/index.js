require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

const connectDB = require('./config/db');
const errorHandler = require('./middleware/error');
const mongoose = require('mongoose');

// Configure global mongoose settings for frontend compatibility
mongoose.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    ret.id = ret._id;
    return ret;
  }
});
mongoose.set('toObject', { virtuals: true });

// Route imports
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const courseRoutes = require('./routes/courses');
const subjectRoutes = require('./routes/subjects');
const attendanceRoutes = require('./routes/attendance');
const noticeRoutes = require('./routes/notices');
const assignmentRoutes = require('./routes/assignments');
const examResultRoutes = require('./routes/examResults');
const feeRoutes = require('./routes/fees');
const grievanceRoutes = require('./routes/grievances');
const documentRoutes = require('./routes/documents');
const notificationRoutes = require('./routes/notifications');
const chatbotRoutes = require('./routes/chatbot');
const materialRoutes = require('./routes/materials');
const submissionRoutes = require('./routes/submissions');

const app = express();

// Connect DB
connectDB();

// Middleware
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors()); // Permissive CORS for troubleshooting
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));
app.use(morgan('dev'));

// Static file serving
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/subjects', subjectRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/notices', noticeRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/results', examResultRoutes);
app.use('/api/fees', feeRoutes);
app.use('/api/grievances', grievanceRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/materials', materialRoutes);
app.use('/api/submissions', submissionRoutes);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date(), server: 'CIMDR ERP Node.js' }));

// Error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, '127.0.0.1', async () => {
  console.log(`\n🚀 CIMDR ERP Server running on port ${PORT}`);
  console.log(`📡 API: http://localhost:${PORT}/api`);
  console.log(`🏥 Health: http://localhost:${PORT}/api/health`);

  // Seed admin user
  await seedAdmin();
});

async function seedAdmin() {
  try {
    const User = require('./models/User');
    const bcrypt = require('bcryptjs');
    const existing = await User.findOne({ role: 'ADMIN' });
    if (!existing) {
      const hashed = await bcrypt.hash('admin123', 12);
      await User.collection.insertOne({
        email: 'admin@cimdr.ac.in',
        username: 'admin',
        passwordHash: hashed,
        fullName: 'System Administrator',
        role: 'ADMIN',
        phone: '0000000000',
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      console.log('✅ Admin seeded: admin@cimdr.ac.in / admin123');
    } else {
      console.log(`ℹ️  Admin exists: ${existing.email}`);
    }
  } catch (err) {
    console.error('❌ Seeder error:', err.message);
  }
}

module.exports = app;
