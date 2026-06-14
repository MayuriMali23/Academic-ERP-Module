const mongoose = require('mongoose');
const StudentProfile = require('./src/models/StudentProfile');

mongoose.connect('mongodb://localhost:27017/cimdr_erp')
  .then(async () => {
    console.log("Connected");
    
    // Update all student profiles to semester 2
    const result = await StudentProfile.updateMany({}, { $set: { currentSemester: 2 } });
    console.log("Updated all students to semester 2:", result);
    
    mongoose.disconnect();
  });
