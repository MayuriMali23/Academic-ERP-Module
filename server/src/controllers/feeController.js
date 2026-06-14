const Fee = require('../models/Fee');
const User = require('../models/User');
const { sendFeeReminder } = require('../services/emailService');
const { sendFeeReminderWA } = require('../services/whatsappService');

exports.getFees = async (req, res, next) => {
  try {
    const filter = req.user.role === 'STUDENT' ? { studentId: req.user._id } : {};
    if (req.query.studentId) filter.studentId = req.query.studentId;
    const fees = await Fee.find(filter)
      .populate('studentId', 'fullName studentId email phone')
      .sort({ dueDate: 1 });
    res.json({ success: true, data: fees });
  } catch (err) { next(err); }
};

exports.createFee = async (req, res, next) => {
  try {
    const fee = await Fee.create(req.body);
    res.status(201).json({ success: true, data: fee });
  } catch (err) { next(err); }
};

exports.updateFee = async (req, res, next) => {
  try {
    const fee = await Fee.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, data: fee });
  } catch (err) { next(err); }
};

exports.deleteFee = async (req, res, next) => {
  try {
    await Fee.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Fee deleted' });
  } catch (err) { next(err); }
};

// @POST /api/fees/send-reminders — Admin: send bulk reminders
exports.sendReminders = async (req, res, next) => {
  try {
    const overdueFees = await Fee.find({
      status: { $in: ['PENDING', 'PARTIAL'] },
      dueDate: { $lte: new Date() },
      reminderSent: false,
    }).populate('studentId');

    let sent = 0;
    for (const fee of overdueFees) {
      const student = fee.studentId;
      if (student?.email) await sendFeeReminder(student, fee);
      if (student?.phone) await sendFeeReminderWA(student, fee);
      fee.reminderSent = true;
      await fee.save();
      sent++;
    }

    res.json({ success: true, message: `Reminders sent to ${sent} students` });
  } catch (err) { next(err); }
};
