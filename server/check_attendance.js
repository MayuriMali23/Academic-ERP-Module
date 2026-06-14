const mongoose = require('mongoose');
const Attendance = require('./src/models/Attendance');
const User = require('./src/models/User');

mongoose.connect('mongodb://localhost:27017/cimdr_erp').then(async () => {
    console.log("Connected");
    const records = await Attendance.find().populate('subjectId');
    console.log("Attendance records:", JSON.stringify(records, null, 2));
    
    mongoose.disconnect();
});
