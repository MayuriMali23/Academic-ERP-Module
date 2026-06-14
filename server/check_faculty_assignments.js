const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Assignment = require('./src/models/Assignment');
const User = require('./src/models/User');

dotenv.config();

async function checkFacultyAssignments() {
  try {
    const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
    await mongoose.connect(uri, { dbName: 'cimdr_erp' });
    console.log('Connected to MongoDB');

    const assignments = await Assignment.find().populate('facultyId');
    console.log(`\nFound ${assignments.length} assignments in total.`);

    for (const a of assignments) {
      console.log(`- Title: ${a.title}`);
      console.log(`  Faculty: ${a.facultyId?.fullName} (${a.facultyId?.email}) ID: ${a.facultyId?._id}`);
      console.log(`  Stored facultyId: ${a.facultyId}`);
    }

    const faculty = await User.find({ role: 'FACULTY' });
    console.log(`\nFound ${faculty.length} faculty members:`);
    for (const f of faculty) {
      const count = await Assignment.countDocuments({ facultyId: f._id });
      console.log(`- ${f.fullName} (${f.email}) ID: ${f._id} -> Has ${count} assignments`);
    }

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

checkFacultyAssignments();
