const nodemailer = require('nodemailer');

let transporter = null;

const getTransporter = () => {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT),
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }
  return transporter;
};

// Generic email sender
const sendEmail = async ({ to, subject, html }) => {
  try {
    const t = getTransporter();
    await t.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
    });
    console.log(`📧 Email sent to ${to}`);
    return true;
  } catch (err) {
    console.error(`❌ Email error: ${err.message}`);
    return false;
  }
};

// Fee pending reminder
const sendFeeReminder = async (student, fee) => {
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden">
      <div style="background:#1e3a5f;padding:24px;text-align:center">
        <h1 style="color:white;margin:0;font-size:22px">CIMDR EduPortal</h1>
        <p style="color:#93c5fd;margin:4px 0 0">Fee Payment Reminder</p>
      </div>
      <div style="padding:32px">
        <p style="color:#374151">Dear <strong>${student.fullName}</strong>,</p>
        <p style="color:#6b7280">This is a reminder that your fee payment is pending.</p>
        <div style="background:#fef3c7;border-left:4px solid #f59e0b;padding:16px;border-radius:8px;margin:20px 0">
          <p style="margin:0;color:#92400e;font-weight:bold">${fee.title}</p>
          <p style="margin:4px 0;color:#92400e">Amount Due: ₹${(fee.amount - fee.amountPaid).toFixed(2)}</p>
          <p style="margin:4px 0;color:#92400e">Due Date: ${new Date(fee.dueDate).toLocaleDateString('en-IN')}</p>
        </div>
        <p style="color:#6b7280">Please log in to the portal and clear your dues to avoid penalties.</p>
        <a href="${process.env.FRONTEND_URL}/student/fees" style="display:inline-block;background:#2563eb;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;margin-top:8px">Pay Now</a>
      </div>
      <div style="background:#f8fafc;padding:16px;text-align:center;color:#9ca3af;font-size:12px">
        CIMDR — Chintamanrao Institute of Management Development and Research
      </div>
    </div>`;
  return sendEmail({ to: student.email, subject: `⚠️ Fee Reminder: ${fee.title}`, html });
};

// Exam notice
const sendExamNotice = async (student, notice) => {
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden">
      <div style="background:#1e3a5f;padding:24px;text-align:center">
        <h1 style="color:white;margin:0;font-size:22px">CIMDR EduPortal</h1>
        <p style="color:#93c5fd;margin:4px 0 0">Exam / Important Notice</p>
      </div>
      <div style="padding:32px">
        <p style="color:#374151">Dear <strong>${student.fullName}</strong>,</p>
        <div style="background:#eff6ff;border-left:4px solid #3b82f6;padding:16px;border-radius:8px;margin:20px 0">
          <h3 style="margin:0;color:#1d4ed8">${notice.title}</h3>
          <p style="color:#374151;margin-top:8px">${notice.content}</p>
        </div>
        <a href="${process.env.FRONTEND_URL}/student/notices" style="display:inline-block;background:#2563eb;color:white;padding:12px 24px;border-radius:8px;text-decoration:none">View Portal</a>
      </div>
      <div style="background:#f8fafc;padding:16px;text-align:center;color:#9ca3af;font-size:12px">
        CIMDR — Chintamanrao Institute of Management Development and Research
      </div>
    </div>`;
  return sendEmail({ to: student.email, subject: `📢 Notice: ${notice.title}`, html });
};

// Result published notification
const sendResultNotification = async (student, semester, academicYear) => {
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden">
      <div style="background:#1e3a5f;padding:24px;text-align:center">
        <h1 style="color:white;margin:0;font-size:22px">CIMDR EduPortal</h1>
        <p style="color:#93c5fd;margin:4px 0 0">Exam Results Published</p>
      </div>
      <div style="padding:32px">
        <p style="color:#374151">Dear <strong>${student.fullName}</strong>,</p>
        <div style="background:#f0fdf4;border-left:4px solid #22c55e;padding:16px;border-radius:8px;margin:20px 0">
          <h3 style="margin:0;color:#15803d">🎓 Results Available!</h3>
          <p style="color:#374151;margin-top:8px">Your Semester <strong>${semester}</strong> results for <strong>${academicYear}</strong> have been published.</p>
        </div>
        <a href="${process.env.FRONTEND_URL}/student/results" style="display:inline-block;background:#16a34a;color:white;padding:12px 24px;border-radius:8px;text-decoration:none">View Results</a>
      </div>
      <div style="background:#f8fafc;padding:16px;text-align:center;color:#9ca3af;font-size:12px">
        CIMDR — Chintamanrao Institute of Management Development and Research
      </div>
    </div>`;
  return sendEmail({ to: student.email, subject: `🎓 Semester ${semester} Results Published!`, html });
};

// Document request approved with PDF
const sendDocumentReady = async (student, docRequest, pdfPath) => {
  const html = `
    <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden">
      <div style="background:#1e3a5f;padding:24px;text-align:center">
        <h1 style="color:white;margin:0;font-size:22px">CIMDR EduPortal</h1>
        <p style="color:#93c5fd;margin:4px 0 0">Document Request Approved</p>
      </div>
      <div style="padding:32px">
        <p style="color:#374151">Dear <strong>${student.fullName}</strong>,</p>
        <div style="background:#f0fdf4;border-left:4px solid #22c55e;padding:16px;border-radius:8px;margin:20px 0">
          <h3 style="margin:0;color:#15803d">✅ Your document is ready!</h3>
          <p style="color:#374151;margin-top:8px">Your <strong>${docRequest.documentType.replace('_', ' ')}</strong> certificate has been approved and generated.</p>
          <p style="color:#6b7280;margin:0">Please find the document attached to this email.</p>
        </div>
        <a href="${process.env.FRONTEND_URL}/student/documents" style="display:inline-block;background:#2563eb;color:white;padding:12px 24px;border-radius:8px;text-decoration:none">View in Portal</a>
      </div>
      <div style="background:#f8fafc;padding:16px;text-align:center;color:#9ca3af;font-size:12px">
        CIMDR — Chintamanrao Institute of Management Development and Research
      </div>
    </div>`;

  try {
    const t = getTransporter();
    await t.sendMail({
      from: process.env.EMAIL_FROM,
      to: student.email,
      subject: `✅ Your ${docRequest.documentType.replace('_', ' ')} Certificate is Ready`,
      html,
      attachments: pdfPath ? [{ filename: `${docRequest.documentType}_${student.studentId}.pdf`, path: pdfPath }] : [],
    });
    return true;
  } catch (err) {
    console.error(`❌ Email error: ${err.message}`);
    return false;
  }
};

module.exports = { sendEmail, sendFeeReminder, sendExamNotice, sendResultNotification, sendDocumentReady };
