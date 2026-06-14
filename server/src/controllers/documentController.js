const DocumentRequest = require('../models/DocumentRequest');
const User = require('../models/User');
const StudentProfile = require('../models/StudentProfile');
const Course = require('../models/Course');
const Notification = require('../models/Notification');
const { generateDocumentPDF } = require('../services/pdfService');
const { sendDocumentReady } = require('../services/emailService');
const { sendDocumentReadyWA } = require('../services/whatsappService');

// @POST /api/documents — Student submits request
exports.createRequest = async (req, res, next) => {
  try {
    const { documentType, reason } = req.body;
    if (!documentType || !reason) {
      return res.status(400).json({ success: false, message: 'Document type and reason are required' });
    }
    if (reason.length < 10) {
      return res.status(400).json({ success: false, message: 'Reason must be at least 10 characters' });
    }

    const docReq = await DocumentRequest.create({
      studentId: req.user._id,
      documentType,
      reason,
    });

    // Notify all admins
    const admins = await User.find({ role: 'ADMIN', isActive: true });
    await Promise.all(admins.map(admin =>
      Notification.create({
        userId: admin._id,
        title: 'New Document Request',
        message: `${req.user.fullName} requested a ${documentType.replace('_', ' ')} certificate`,
        type: 'document',
        link: '/admin/documents',
      })
    ));

    res.status(201).json({ success: true, data: docReq, message: 'Document request submitted successfully' });
  } catch (err) { next(err); }
};

// @GET /api/documents/my — Student's own requests
exports.getMyRequests = async (req, res, next) => {
  try {
    const requests = await DocumentRequest.find({ studentId: req.user._id })
      .sort({ createdAt: -1 });
    res.json({ success: true, data: requests });
  } catch (err) { next(err); }
};

// @GET /api/documents — Admin: all requests
exports.getAllRequests = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = status ? { status } : {};
    const total = await DocumentRequest.countDocuments(filter);
    const requests = await DocumentRequest.find(filter)
      .populate('studentId', 'fullName email studentId phone')
      .populate('processedBy', 'fullName')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit));

    res.json({ success: true, data: requests, total, page: Number(page), totalPages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
};

// @PUT /api/documents/:id/process — Admin: approve or reject
exports.processRequest = async (req, res, next) => {
  try {
    const { action, adminNote } = req.body; // action: 'APPROVED' | 'REJECTED'
    if (!['APPROVED', 'REJECTED'].includes(action)) {
      return res.status(400).json({ success: false, message: 'Invalid action' });
    }

    const docReq = await DocumentRequest.findById(req.params.id).populate('studentId');
    if (!docReq) return res.status(404).json({ success: false, message: 'Request not found' });

    docReq.status = action === 'APPROVED' ? 'APPROVED' : 'REJECTED';
    docReq.adminNote = adminNote || '';
    docReq.processedBy = req.user.id;
    docReq.processedAt = new Date();

    if (action === 'APPROVED') {
      await docReq.save();

      // Generate PDF
      const student = docReq.studentId;
      const profile = await StudentProfile.findOne({ userId: student._id });
      const course = profile?.courseId ? await Course.findById(profile.courseId) : null;

      const { filePath } = await generateDocumentPDF(student, profile, course, docReq);
      docReq.pdfPath = filePath;
      await docReq.save();

      // Send email with PDF
      const emailSent = await sendDocumentReady(student, docReq, filePath);
      if (emailSent) docReq.emailSent = true;

      // Send WhatsApp
      if (student.phone) await sendDocumentReadyWA(student, docReq.documentType);

      // Notify student
      await Notification.create({
        userId: student._id,
        title: '✅ Document Request Approved',
        message: `Your ${docReq.documentType.replace('_', ' ')} certificate has been generated and sent to your email.`,
        type: 'document',
        link: '/student/documents',
      });
    } else {
      await docReq.save();
      // Notify student of rejection
      await Notification.create({
        userId: docReq.studentId._id,
        title: '❌ Document Request Rejected',
        message: `Your ${docReq.documentType.replace('_', ' ')} request was rejected. Reason: ${adminNote || 'See admin note.'}`,
        type: 'document',
        link: '/student/documents',
      });
    }

    await docReq.save();
    res.json({ success: true, data: docReq, message: `Request ${action.toLowerCase()} successfully` });
  } catch (err) { next(err); }
};

// @GET /api/documents/:id/download — Download PDF
exports.downloadDocument = async (req, res, next) => {
  try {
    const docReq = await DocumentRequest.findById(req.params.id);
    if (!docReq || !docReq.pdfPath) {
      return res.status(404).json({ success: false, message: 'Document not found' });
    }
    // Auth check: student can only download their own
    if (req.user.role === 'STUDENT' && docReq.studentId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }
    res.download(docReq.pdfPath);
  } catch (err) { next(err); }
};

exports.markAsReceived = async (req, res, next) => {
  try {
    const docReq = await DocumentRequest.findById(req.params.id);
    if (!docReq) return res.status(404).json({ success: false, message: 'Request not found' });
    if (docReq.status !== 'PENDING') return res.status(400).json({ success: false, message: 'Only pending requests can be marked as received' });

    docReq.status = 'RECEIVED';
    await docReq.save();
    res.json({ success: true, data: docReq, message: 'Request marked as received' });
  } catch (err) { next(err); }
};

// @GET /api/documents/pending-count — Admin notification count
exports.getPendingCount = async (req, res, next) => {
  try {
    const count = await DocumentRequest.countDocuments({ status: 'PENDING' });
    res.json({ success: true, data: { count } });
  } catch (err) { next(err); }
};
