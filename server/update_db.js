const mongoose = require('mongoose');
const StudentProfile = require('./src/models/StudentProfile');
const User = require('./src/models/User');

mongoose.connect('mongodb://localhost:27017/cimdr_erp')
  .then(async () => {
    console.log("Connected");
    const user = await User.findOne({ fullName: /Priyanka Admuthe/i });
    if (!user) {
      console.log("User not found");
      process.exit(0);
    }
    
    // Update student profile semester to 2
    const result = await StudentProfile.updateOne({ userId: user._id }, { $set: { currentSemester: 2 } });
    console.log("Update Result:", result);
    
    mongoose.disconnect();
  });
