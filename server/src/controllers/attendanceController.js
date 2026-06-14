const Attendance = require('../models/Attendance');

// @POST /api/attendance
exports.markAttendance = async (req, res, next) => {
  try {
    const { subjectId, date, records } = req.body;
    
    // Normalize status to lowercase for schema validation
    const normalizedRecords = records.map(r => ({
      studentId: r.studentId,
      status: r.status ? r.status.toLowerCase() : 'absent'
    }));

    const present = normalizedRecords.filter(r => r.status === 'present').length;
    const absent = normalizedRecords.filter(r => r.status === 'absent').length;
    
    const attendance = await Attendance.findOneAndUpdate(
      { subjectId, date: new Date(date) },
      { 
        facultyId: req.user._id, 
        subjectId, 
        date: new Date(date), 
        records: normalizedRecords, 
        totalPresent: present, 
        totalAbsent: absent 
      },
      { upsert: true, new: true }
    );
    res.json({ success: true, data: attendance, message: 'Attendance marked successfully' });
  } catch (err) { next(err); }
};

// @GET /api/attendance/subject/:subjectId
exports.getSubjectAttendance = async (req, res, next) => {
  try {
    const records = await Attendance.find({ subjectId: req.params.subjectId }).sort({ date: -1 });
    res.json({ success: true, data: records });
  } catch (err) { next(err); }
};

// @GET /api/attendance/student (or /api/attendance/my)
exports.getStudentAttendance = async (req, res, next) => {
  try {
    const studentId = req.user._id;
    const records = await Attendance.find({ 'records.studentId': studentId }).populate('subjectId', 'name code semester');
    
    const summary = {};
    let currentSemester = 1;
    
    records.forEach(session => {
      const subject = session.subjectId;
      if (!subject) return;
      const key = subject._id.toString();
      currentSemester = subject.semester || currentSemester;
      
      if (!summary[key]) {
        summary[key] = { 
          subjectId: key, 
          subjectName: subject.name, 
          subjectCode: subject.code, 
          totalSessions: 0, 
          presentSessions: 0 
        };
      }
      const rec = session.records.find(r => r.studentId.toString() === studentId.toString());
      if (rec) {
        summary[key].totalSessions++;
        if (rec.status.toUpperCase() === 'PRESENT') summary[key].presentSessions++;
      }
    });
    
    const subjects = Object.values(summary).map(s => {
      const percentage = s.totalSessions > 0 ? Math.round((s.presentSessions / s.totalSessions) * 100) : 0;
      return { ...s, percentage, belowThreshold: percentage < 75 };
    });
    
    res.json({ success: true, data: { subjects, semester: currentSemester } });
  } catch (err) { next(err); }
};

// @GET /api/attendance/my/sessions
exports.getMySessions = async (req, res, next) => {
  try {
    const studentId = req.user._id;
    const records = await Attendance.find({ 'records.studentId': studentId })
      .populate('subjectId', 'name code')
      .sort({ date: -1 });
      
    const sessions = [];
    records.forEach(session => {
      if (!session.subjectId) return;
      const rec = session.records.find(r => r.studentId.toString() === studentId.toString());
      if (rec) {
        sessions.push({
          date: session.date,
          subjectName: session.subjectId.name,
          subjectCode: session.subjectId.code,
          status: rec.status.toUpperCase()
        });
      }
    });
    
    res.json({ success: true, data: sessions });
  } catch (err) { next(err); }
};

// @GET /api/attendance/my/:subjectId
exports.getMyForSubject = async (req, res, next) => {
  try {
    const studentId = req.user._id;
    const { subjectId } = req.params;
    const records = await Attendance.find({ subjectId, 'records.studentId': studentId })
      .populate('subjectId', 'name code')
      .sort({ date: -1 });
      
    if (!records.length) return res.json({ success: true, data: null });
    
    const subject = records[0].subjectId;
    let totalSessions = 0;
    let presentSessions = 0;
    const sessions = [];
    
    records.forEach(session => {
      const rec = session.records.find(r => r.studentId.toString() === studentId.toString());
      if (rec) {
        totalSessions++;
        if (rec.status.toUpperCase() === 'PRESENT') presentSessions++;
        sessions.push({ date: session.date, status: rec.status.toUpperCase() });
      }
    });
    
    const percentage = totalSessions > 0 ? Math.round((presentSessions / totalSessions) * 100) : 0;
    
    res.json({ 
      success: true, 
      data: {
        subjectName: subject.name,
        subjectCode: subject.code,
        totalSessions,
        presentSessions,
        percentage,
        belowThreshold: percentage < 75,
        sessions
      } 
    });
  } catch (err) { next(err); }
};

// @GET /api/attendance/student/:studentId
exports.getStudentAttendanceById = async (req, res, next) => {
  try {
    const { studentId } = req.params;
    const records = await Attendance.find({ 'records.studentId': studentId }).populate('subjectId', 'name code');
    const summary = {};
    records.forEach(session => {
      const key = session.subjectId?._id?.toString();
      if (!key) return;
      if (!summary[key]) summary[key] = { subject: session.subjectId, total: 0, present: 0, absent: 0, leave: 0 };
      const rec = session.records.find(r => r.studentId.toString() === studentId);
      if (rec) { summary[key].total++; summary[key][rec.status]++; }
    });
    const result = Object.values(summary).map(s => ({ ...s, percentage: s.total > 0 ? Math.round((s.present / s.total) * 100) : 0 }));
    res.json({ success: true, data: result });
  } catch (err) { next(err); }
};
