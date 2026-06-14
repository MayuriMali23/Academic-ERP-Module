const Notice = require('../models/Notice');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { sendExamNotice } = require('../services/emailService');
const { sendNoticeWA } = require('../services/whatsappService');

// @GET /api/notices
exports.getNotices = async (req, res, next) => {
  try {
    const { category, page = 1, limit = 10 } = req.query;
    const filter = { isArchived: false };
    if (category) filter.category = category;

    // Students & faculty see notices for 'all' or their role
    if (req.user.role === 'STUDENT') {
      const StudentProfile = require('../models/StudentProfile');
      const profile = await StudentProfile.findOne({ userId: req.user.id }).populate('courseId');
      const courseCode = profile?.courseId?.code;
      
      filter.$or = [
        { targetAudience: 'all' },
        { targetAudience: 'students' }
      ];
      if (courseCode) {
        filter.$or.push({ targetAudience: courseCode });
      }
    } else if (req.user.role === 'FACULTY') {
      filter.targetAudience = { $in: ['all', 'faculty'] };
    }

    const total = await Notice.countDocuments(filter);
    const notices = await Notice.find(filter)
      .populate('createdBy', 'fullName role')
      .sort({ isPinned: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, data: notices, total, page: Number(page), totalPages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
};

// @POST /api/notices
exports.createNotice = async (req, res, next) => {
  try {
    let data = req.body;
    if (req.body.data && typeof req.body.data === 'string') {
      try {
        data = JSON.parse(req.body.data);
      } catch (e) {
        return res.status(400).json({ success: false, message: 'Invalid JSON in data field' });
      }
    }

    const { title, content, category, targetAudience, isPinned, sendEmail, sendWhatsApp } = data;

    const payload = {
      createdBy: req.user.id,
      title, content, category: category || 'general',
      targetAudience: targetAudience || 'all',
      isPinned: isPinned || false,
    };

    if (req.file) {
      payload.attachmentUrl = `/uploads/${req.file.filename}`;
      payload.attachmentName = req.file.originalname;
    }

    const notice = await Notice.create(payload);

    // Get recipients
    let recipientFilter = { isActive: true };
    if (targetAudience === 'students') recipientFilter.role = 'STUDENT';
    else if (targetAudience === 'faculty') recipientFilter.role = 'FACULTY';
    const recipients = await User.find(recipientFilter).select('email phone fullName role _id');

    // Create in-app notifications
    await Notification.insertMany(recipients.map(r => ({
      userId: r._id,
      title: `📢 ${notice.title}`,
      message: notice.content.slice(0, 100) + (notice.content.length > 100 ? '...' : ''),
      type: 'notice',
      link: '/student/notices',
    })));

    // Send emails for exam/fee/result/urgent notices
    if (sendEmail && ['exam', 'fee', 'result', 'urgent'].includes(category)) {
      notice.emailSent = true;
      await notice.save();
      for (const r of recipients.slice(0, 50)) { // limit to 50 to avoid spam
        await sendExamNotice(r, notice);
      }
    }

    // Send WhatsApp
    if (sendWhatsApp) {
      notice.whatsappSent = true;
      await notice.save();
      for (const r of recipients.slice(0, 30)) {
        if (r.phone) await sendNoticeWA(r, notice);
      }
    }

    res.status(201).json({ success: true, data: notice, message: 'Notice published successfully' });
  } catch (err) { next(err); }
};

// @PUT /api/notices/:id
exports.updateNotice = async (req, res, next) => {
  try {
    let data = req.body;
    if (req.body.data && typeof req.body.data === 'string') {
      try {
        data = JSON.parse(req.body.data);
      } catch (e) {
        return res.status(400).json({ success: false, message: 'Invalid JSON in data field' });
      }
    }

    if (req.file) {
      data.attachmentUrl = `/uploads/${req.file.filename}`;
      data.attachmentName = req.file.originalname;
    }

    const notice = await Notice.findByIdAndUpdate(req.params.id, data, { new: true });
    if (!notice) return res.status(404).json({ success: false, message: 'Notice not found' });
    res.json({ success: true, data: notice });
  } catch (err) { next(err); }
};

// @DELETE /api/notices/:id
exports.deleteNotice = async (req, res, next) => {
  try {
    const notice = await Notice.findByIdAndDelete(req.params.id);
    if (!notice) return res.status(404).json({ success: false, message: 'Notice not found' });
    res.json({ success: true, message: 'Notice deleted' });
  } catch (err) { next(err); }
};
