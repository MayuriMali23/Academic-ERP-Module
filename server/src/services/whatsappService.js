const twilio = require('twilio');

const getClient = () => {
  if (!process.env.TWILIO_ACCOUNT_SID || process.env.TWILIO_ACCOUNT_SID === 'your_twilio_sid') {
    return null; // Twilio not configured
  }
  return twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
};

const sendWhatsApp = async (to, message) => {
  const client = getClient();
  if (!client) {
    console.log('⚠️  WhatsApp (Twilio) not configured, skipping...');
    return false;
  }
  try {
    // Format phone: must be 'whatsapp:+91XXXXXXXXXX'
    const formattedTo = to.startsWith('whatsapp:') ? to : `whatsapp:+91${to.replace(/\D/g, '')}`;
    await client.messages.create({
      from: process.env.TWILIO_WHATSAPP_FROM,
      to: formattedTo,
      body: message,
    });
    console.log(`📱 WhatsApp sent to ${to}`);
    return true;
  } catch (err) {
    console.error(`❌ WhatsApp error: ${err.message}`);
    return false;
  }
};

const sendFeeReminderWA = (student, fee) =>
  sendWhatsApp(
    student.phone,
    `*CIMDR EduPortal* 🏫\n\nDear ${student.fullName},\n\n⚠️ *Fee Payment Reminder*\n📋 ${fee.title}\n💰 Amount Due: ₹${(fee.amount - fee.amountPaid).toFixed(2)}\n📅 Due Date: ${new Date(fee.dueDate).toLocaleDateString('en-IN')}\n\nPlease log in to the portal to pay.\n${process.env.FRONTEND_URL}`
  );

const sendNoticeWA = (student, notice) =>
  sendWhatsApp(
    student.phone,
    `*CIMDR EduPortal* 🏫\n\n📢 *New Notice*\n\n*${notice.title}*\n\n${notice.content.slice(0, 200)}${notice.content.length > 200 ? '...' : ''}\n\nView full notice: ${process.env.FRONTEND_URL}/student/notices`
  );

const sendResultWA = (student, semester) =>
  sendWhatsApp(
    student.phone,
    `*CIMDR EduPortal* 🏫\n\n🎓 *Results Published!*\n\nDear ${student.fullName},\n\nYour Semester ${semester} results have been published!\n\nView now: ${process.env.FRONTEND_URL}/student/results`
  );

const sendDocumentReadyWA = (student, docType) =>
  sendWhatsApp(
    student.phone,
    `*CIMDR EduPortal* 🏫\n\n✅ *Document Ready*\n\nDear ${student.fullName},\n\nYour *${docType.replace('_', ' ')}* certificate has been approved. Please check your email for the attached document.\n\n${process.env.FRONTEND_URL}/student/documents`
  );

module.exports = { sendWhatsApp, sendFeeReminderWA, sendNoticeWA, sendResultWA, sendDocumentReadyWA };
