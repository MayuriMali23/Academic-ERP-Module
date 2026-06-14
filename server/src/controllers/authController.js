const jwt = require('jsonwebtoken');
const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');

const generateTokens = (userId) => {
  const accessToken = jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_ACCESS_EXPIRE });
  const refreshToken = jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_REFRESH_EXPIRE });
  return { accessToken, refreshToken };
};

// @POST /api/auth/register
exports.register = async (req, res, next) => {
  try {
    const { email, username, password, fullName, role, phone, courseCode, semester, academicYear } = req.body;

    if (!email || !username || !password || !fullName || !role) {
      return res.status(400).json({ success: false, message: 'Please fill all required fields' });
    }

    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing) {
      return res.status(400).json({ success: false, message: 'Email or username already exists' });
    }

    const user = await User.create({ email, username, passwordHash: password, fullName, role, phone });

    // Create student profile if role is STUDENT
    if (role === 'STUDENT') {
      let resolvedCourseId = null;
      if (courseCode) {
        // Try to find the course, if not exists, we can optionally create it or just leave null
        // For simplicity, assuming a Course model exists. If you don't have a Course model imported, 
        // we'll need to handle it gracefully. We require the Course model.
        const Course = require('../models/Course');
        let course = await Course.findOne({ code: courseCode });
        if (!course) {
          course = await Course.create({ name: courseCode, code: courseCode, totalSemesters: 6 });
        }
        resolvedCourseId = course._id;
      }

      await StudentProfile.create({
        userId: user._id,
        courseId: resolvedCourseId,
        currentSemester: semester || 1,
        academicYear: academicYear || new Date().getFullYear().toString(),
        guardianPhone: phone || ''
      });
    }

    const { accessToken, refreshToken } = generateTokens(user._id);

    res.status(201).json({
      success: true,
      data: {
        user: { id: user._id, studentId: user.studentId, email: user.email, fullName: user.fullName, role: user.role },
        accessToken,
        refreshToken,
      },
    });
  } catch (err) { next(err); }
};

// @POST /api/auth/login
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email });
    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    user.lastLogin = new Date();
    await user.save({ validateBeforeSave: false });

    const { accessToken, refreshToken } = generateTokens(user._id);

    res.json({
      success: true,
      data: {
        user: { id: user._id, studentId: user.studentId, email: user.email, username: user.username, fullName: user.fullName, role: user.role, avatarUrl: user.avatarUrl, phone: user.phone },
        accessToken,
        refreshToken,
      },
    });
  } catch (err) { next(err); }
};

// @POST /api/auth/refresh
exports.refreshToken = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(401).json({ success: false, message: 'No refresh token' });
    const decoded = jwt.verify(refreshToken, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).json({ success: false, message: 'User not found' });
    const { accessToken, refreshToken: newRefresh } = generateTokens(user._id);
    res.json({ success: true, data: { accessToken, refreshToken: newRefresh } });
  } catch (err) {
    res.status(401).json({ success: false, message: 'Invalid refresh token' });
  }
};

// @GET /api/auth/me
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });

    let profile = null;
    if (user.role === 'STUDENT') {
      profile = await StudentProfile.findOne({ userId: user._id }).populate('courseId');
    }

    res.json({ success: true, data: { ...user.toObject(), profile } });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
