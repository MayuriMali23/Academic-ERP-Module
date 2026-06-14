const mongoose = require('mongoose');
const User = require('./src/models/User');
const StudentProfile = require('./src/models/StudentProfile');

mongoose.connect('mongodb://localhost:27017/cimdr_erp').then(async () => {
    console.log("Connected to MongoDB");
    
    // Find users with "test" in their name or email
    const testUsers = await User.find({ 
        $or: [
            { fullName: /test/i },
            { email: /test/i }
        ]
    });
    
    if (testUsers.length === 0) {
        console.log("No test users found.");
    } else {
        console.log(`Found ${testUsers.length} test user(s).`);
        for (const user of testUsers) {
            console.log(`Deleting user: ${user.fullName} (${user.email})`);
            await User.findByIdAndDelete(user._id);
            
            // Also delete associated student profile if it exists
            if (user.role === 'STUDENT') {
                const profileResult = await StudentProfile.findOneAndDelete({ userId: user._id });
                if (profileResult) {
                    console.log(`Deleted associated student profile for ${user.fullName}`);
                }
            }
        }
        console.log("Test user(s) removed successfully.");
    }
    
    mongoose.disconnect();
}).catch(err => {
    console.error(err);
});
