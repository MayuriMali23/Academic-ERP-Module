const mongoose = require('mongoose');
const Attendance = require('./src/models/Attendance');
const Subject = require('./src/models/Subject');

mongoose.connect('mongodb://localhost:27017/cimdr_erp').then(async () => {
    console.log("Connected to MongoDB");
    
    const subject = await Subject.findOne({ name: /Operation Management/i });
    if (!subject) {
        console.log("Operation Management subject not found.");
    } else {
        const result = await Attendance.deleteMany({ subjectId: subject._id });
        console.log(`Deleted ${result.deletedCount} attendance records for ${subject.name}.`);
    }
    
    mongoose.disconnect();
}).catch(err => {
    console.error(err);
});
