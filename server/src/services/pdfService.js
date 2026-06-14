const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

const UPLOAD_DIR = path.join(__dirname, '../../uploads/documents');

// Ensure directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const generateDocumentPDF = async (student, profile, course, docRequest) => {
  return new Promise((resolve, reject) => {
    const fileName = `${docRequest.documentType}_${student.studentId}_${Date.now()}.pdf`;
    const filePath = path.join(UPLOAD_DIR, fileName);

    const doc = new PDFDocument({ margin: 50, size: 'A4' });
    const stream = fs.createWriteStream(filePath);

    doc.pipe(stream);

    // --- Header ---
    doc.rect(0, 0, doc.page.width, 120).fill('#1e3a5f');
    doc.fillColor('white')
      .fontSize(22)
      .font('Helvetica-Bold')
      .text('CIMDR', 0, 25, { align: 'center', width: doc.page.width });
    doc.fontSize(13)
      .font('Helvetica')
      .text('Chintamanrao Institute of Management Development and Research', 0, 52, { align: 'center', width: doc.page.width });
    doc.fontSize(10)
      .text('Approved by AICTE | Affiliated to Shivaji University', 0, 72, { align: 'center', width: doc.page.width });
    doc.fontSize(9)
      .text('Tel: 0233-XXXXXXXX | Email: info@cimdr.ac.in | www.cimdr.ac.in', 0, 88, { align: 'center', width: doc.page.width });

    // --- Document Title ---
    const docTitles = {
      BONAFIDE: 'BONAFIDE CERTIFICATE',
      FEE_RECEIPT: 'FEE RECEIPT',
      TC: 'TRANSFER CERTIFICATE',
      LC: 'LEAVING CERTIFICATE',
      MIGRATION: 'MIGRATION CERTIFICATE',
      CHARACTER: 'CHARACTER CERTIFICATE',
      MARKSHEET: 'MARKSHEET',
      EXAM_HALL_TICKET: 'EXAMINATION HALL TICKET',
    };

    doc.moveDown(4);
    doc.fillColor('#1e3a5f')
      .fontSize(18)
      .font('Helvetica-Bold')
      .text(docTitles[docRequest.documentType] || 'CERTIFICATE', { align: 'center', underline: true });

    doc.moveDown(0.3);
    doc.fillColor('#6b7280')
      .fontSize(9)
      .font('Helvetica')
      .text(`Document No: ${docRequest._id}  |  Date: ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}`, { align: 'center' });

    // --- Divider ---
    doc.moveDown(1);
    doc.strokeColor('#2563eb').lineWidth(2).moveTo(50, doc.y).lineTo(562, doc.y).stroke();
    doc.moveDown(1);

    // --- Body Text ---
    doc.moveDown(1.5);
    doc.fillColor('#111827').fontSize(11).font('Helvetica')
      .text('To Whom It May Concern,', { align: 'left' });
    doc.moveDown(1);

    const bodyTexts = {
      BONAFIDE: `This is to certify that <b>${student.fullName}</b> bearing Student ID <b>${student.studentId}</b> is a bonafide student of this institution. ${student.fullName} is currently enrolled in the <b>${course ? course.name : 'N/A'}</b> programme in Semester <b>${profile ? profile.currentSemester : 'N/A'}</b> for the Academic Year <b>${profile ? profile.academicYear || '2025-2026' : '2025-2026'}</b>.\n\nThis certificate is issued on request of the student for the purpose stated: "${docRequest.reason}".`,
      TC: `This is to certify that <b>${student.fullName}</b> bearing Student ID <b>${student.studentId}</b> was a student of this institution enrolled in <b>${course ? course.name : 'N/A'}</b>. This Transfer Certificate is issued on the request of the student for the purpose: "${docRequest.reason}". The student has no dues pending with the institution.`,
      LC: `This is to certify that <b>${student.fullName}</b> bearing Student ID <b>${student.studentId}</b> has left this institution. This Leaving Certificate is issued for the purpose: "${docRequest.reason}". The student's conduct during their stay was satisfactory.`,
      CHARACTER: `This is to certify that <b>${student.fullName}</b> bearing Student ID <b>${student.studentId}</b> is a student of this institution. Based on our records, the student has maintained good character and conduct throughout their academic tenure. This certificate is issued for: "${docRequest.reason}".`,
      MIGRATION: `This is to certify that <b>${student.fullName}</b> bearing Student ID <b>${student.studentId}</b> is seeking migration from this institution. This Migration Certificate is issued for the purpose: "${docRequest.reason}".`,
      FEE_RECEIPT: `This is to certify that <b>${student.fullName}</b> bearing Student ID <b>${student.studentId}</b> has been issued this fee receipt as requested for: "${docRequest.reason}".`,
      MARKSHEET: `This is to certify that the marks of <b>${student.fullName}</b> bearing Student ID <b>${student.studentId}</b> are as recorded in our system. This marksheet is issued for: "${docRequest.reason}".`,
      EXAM_HALL_TICKET: `This hall ticket is issued to <b>${student.fullName}</b> for the upcoming semester examinations. The student is authorized to appear for the examinations as per the scheduled timetable.`,
    };

    // Render body (simple, no rich text)
    const bodyText = (bodyTexts[docRequest.documentType] || `Certificate issued to ${student.fullName}.`).replace(/<b>/g, '').replace(/<\/b>/g, '');
    doc.fontSize(11).font('Helvetica').fillColor('#374151').text(bodyText, { align: 'justify', lineGap: 4 });

    // --- Student Info Box ---
    doc.moveDown(2);
    const boxTop = doc.y;
    doc.rect(50, boxTop, 512, 115).fill('#f8fafc').stroke('#e2e8f0');
    
    doc.fillColor('#1e3a5f').fontSize(10).font('Helvetica-Bold').text('STUDENT INFORMATION', 65, boxTop + 12);
    doc.strokeColor('#2d4a7a').lineWidth(1).moveTo(65, boxTop + 26).lineTo(547, boxTop + 26).stroke();

    const info = [
      ['Student Name', student.fullName],
      ['Student ID', student.studentId || 'N/A'],
      ['Programme', course ? course.name : 'N/A'],
      ['Semester', profile ? String(profile.currentSemester) : 'N/A'],
      ['Academic Year', profile ? profile.academicYear || '2025-2026' : '2025-2026'],
    ];

    let infoY = boxTop + 34;
    info.forEach(([label, value]) => {
      doc.fillColor('#6b7280').fontSize(9).font('Helvetica-Bold').text(`${label}:`, 65, infoY);
      doc.fillColor('#111827').fontSize(9).font('Helvetica').text(value, 200, infoY);
      infoY += 15;
    });

    // Move Y to below the box
    doc.y = boxTop + 130;

    // --- Signature ---
    doc.moveDown(3);
    const sigY = doc.y;
    doc.strokeColor('#9ca3af').lineWidth(1).moveTo(380, sigY).lineTo(562, sigY).stroke();
    doc.fillColor('#374151').fontSize(10).font('Helvetica-Bold').text('Principal / Registrar', 380, sigY + 5);
    doc.fillColor('#6b7280').fontSize(9).font('Helvetica').text('CIMDR, Sangli', 380, sigY + 18);

    doc.fillColor('#6b7280').fontSize(9).font('Helvetica').text('Place: Sangli', 50, sigY + 5);
    doc.text(`Date: ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'long', year: 'numeric' })}`, 50, sigY + 18);

    // --- Footer ---
    doc.rect(0, 780, doc.page.width, 62).fill('#f1f5f9');
    doc.fillColor('#9ca3af').fontSize(8).font('Helvetica')
      .text('This is a computer-generated document. No physical signature is required. | CIMDR EduPortal', 0, 795, { align: 'center', width: doc.page.width });
    doc.text('Chintamanrao Institute of Management Development and Research | Sangli, Maharashtra', 0, 807, { align: 'center', width: doc.page.width });

    doc.end();

    stream.on('finish', () => {
      resolve({ filePath, fileName });
    });
    stream.on('error', reject);
  });
};

module.exports = { generateDocumentPDF };
