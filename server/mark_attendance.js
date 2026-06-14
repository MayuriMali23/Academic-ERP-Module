const mongoose = require('mongoose');
const Attendance = require('./src/models/Attendance');
const Subject = require('./src/models/Subject');
const User = require('./src/models/User');

mongoose.connect('mongodb://localhost:27017/cimdr_erp').then(async () => {
    console.log("Connected");
    
    const priyanka = await User.findOne({ fullName: /Priyanka Admuthe/i });
    if (!priyanka) {
      console.log("User not found");
      process.exit();
    }
    
    const subject = await Subject.findOne({ name: /Big Data/i });
    if (!subject) {
      console.log("Subject not found");
      process.exit();
    }
    
    console.log(`Marking attendance for ${priyanka.fullName} in ${subject.name}`);
    
    const date = new Date().toISOString().slice(0, 10);
    
    const attendance = await Attendance.findOneAndUpdate(
      { subjectId: subject._id, date: new Date(date) },
      { 
        facultyId: subject.facultyId, 
        subjectId: subject._id, 
        date: new Date(date), 
        records: [{ studentId: priyanka._id, status: 'present' }], 
        totalPresent: 1, 
        totalAbsent: 0 
      },
      { upsert: true, new: true }
    );
    
    console.log("Attendance marked:", attendance);
    
    mongoose.disconnect();
});
