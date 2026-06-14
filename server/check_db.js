const mongoose = require('mongoose');
const Assignment = require('./src/models/Assignment');
const Subject = require('./src/models/Subject');
const StudentProfile = require('./src/models/StudentProfile');
const User = require('./src/models/User');
const Course = require('./src/models/Course'); // added Course

mongoose.connect('mongodb://localhost:27017/cimdr_erp')
  .then(async () => {
    console.log("Connected");
    const user = await User.findOne({ fullName: /Priyanka Admuthe/i });
    if (!user) {
      console.log("User not found");
      process.exit(0);
    }
    console.log("User:", user);
    const profile = await StudentProfile.findOne({ userId: user._id }).populate('courseId');
    console.log("Profile:", profile);

    if (profile) {
      const subjects = await Subject.find({ 
        courseId: profile.courseId._id, 
        semester: profile.currentSemester,
        isActive: true 
      });
      console.log("Subjects for this student:", subjects.map(s => ({ id: s._id, name: s.name, semester: s.semester })));

      const subjectIds = subjects.map(s => s._id);
      const assignments = await Assignment.find({ subjectId: { $in: subjectIds } });
      console.log("Assignments for these subjects:", assignments);
    }
    
    mongoose.disconnect();
  });
