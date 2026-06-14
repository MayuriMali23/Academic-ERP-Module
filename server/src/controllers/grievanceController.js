const Grievance = require('../models/Grievance');

exports.getGrievances = async (req, res, next) => {
  try {
    const filter = req.user.role === 'STUDENT' ? { studentId: req.user._id } : {};
    const grievances = await Grievance.find(filter)
      .populate('studentId', 'fullName studentId email')
      .sort({ createdAt: -1 });
    res.json({ success: true, data: grievances });
  } catch (err) { next(err); }
};

exports.createGrievance = async (req, res, next) => {
  try {
    const { category, subject, description, isAnonymous } = req.body;
    const grievance = await Grievance.create({
      studentId: isAnonymous ? null : req.user._id,
      category, subject, description, isAnonymous: !!isAnonymous,
    });
    res.status(201).json({ success: true, data: grievance });
  } catch (err) { next(err); }
};

exports.updateGrievance = async (req, res, next) => {
  try {
    const { status, adminNote } = req.body;
    const grievance = await Grievance.findByIdAndUpdate(
      req.params.id,
      { status, adminNote, resolvedBy: req.user._id, resolvedAt: status === 'RESOLVED' ? new Date() : null },
      { new: true }
    );
    res.json({ success: true, data: grievance });
  } catch (err) { next(err); }
};

exports.deleteGrievance = async (req, res, next) => {
  try {
    await Grievance.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Grievance deleted' });
  } catch (err) { next(err); }
};
