const mongoose = require('mongoose');
const Attendance = require('./src/models/Attendance');
const Subject = require('./src/models/Subject');
const User = require('./src/models/User');

mongoose.connect('mongodb://localhost:27017/cimdr_erp').then(async () => {
    console.log("Connected");
    
    const student = await User.findOne({ fullName: /Priyanka Admuthe/i });
    if (!student) {
      console.log("User not found");
      process.exit();
    }
    
    const records = await Attendance.find({ 'records.studentId': student._id }).populate('subjectId', 'name code semester');
    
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
      const rec = session.records.find(r => r.studentId.toString() === student._id.toString());
      if (rec) {
        summary[key].totalSessions++;
        if (rec.status.toUpperCase() === 'PRESENT') summary[key].presentSessions++;
      }
    });
    
    const subjects = Object.values(summary).map(s => {
      const percentage = s.totalSessions > 0 ? Math.round((s.presentSessions / s.totalSessions) * 100) : 0;
      return { ...s, percentage, belowThreshold: percentage < 75 };
    });
    
    console.log(JSON.stringify({ subjects, semester: currentSemester }, null, 2));
    
    mongoose.disconnect();
});
