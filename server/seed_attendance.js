const mongoose = require('mongoose');
const Attendance = require('./src/models/Attendance');
const Subject = require('./src/models/Subject');
const User = require('./src/models/User');

mongoose.connect('mongodb://localhost:27017/cimdr_erp').then(async () => {
    console.log("Connected to MongoDB");
    
    const students = await User.find({ role: 'STUDENT' });
    const subjects = await Subject.find();
    
    if (students.length === 0 || subjects.length === 0) {
        console.log("No students or subjects found.");
        process.exit();
    }
    
    const today = new Date();
    today.setUTCHours(0,0,0,0);
    
    // Create attendance records for last 10 days
    for (let i = 0; i < 10; i++) {
        const d = new Date(today);
        d.setUTCDate(today.getUTCDate() - i);
        // Skip weekends
        if (d.getUTCDay() === 0 || d.getUTCDay() === 6) continue;
        
        for (const subject of subjects) {
            // For each subject, randomly mark students present (80% chance) or absent
            const records = students.map(student => ({
                studentId: student._id,
                status: Math.random() < 0.8 ? 'present' : 'absent'
            }));
            
            const totalPresent = records.filter(r => r.status === 'present').length;
            const totalAbsent = records.filter(r => r.status === 'absent').length;
            
            await Attendance.findOneAndUpdate(
                { subjectId: subject._id, date: d },
                {
                    facultyId: subject.facultyId || (await User.findOne({ role: 'FACULTY' }))._id,
                    subjectId: subject._id,
                    date: d,
                    records,
                    totalPresent,
                    totalAbsent
                },
                { upsert: true, new: true, setDefaultsOnInsert: true }
            );
        }
    }
    
    console.log("Seeded attendance for the last 10 days successfully.");
    mongoose.disconnect();
}).catch(err => {
    console.error(err);
});
