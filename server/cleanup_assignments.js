const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Assignment = require('./src/models/Assignment');

dotenv.config();

async function cleanupAssignments() {
  try {
    const uri = process.env.MONGO_URI || process.env.MONGODB_URI;
    await mongoose.connect(uri, { dbName: 'cimdr_erp' });
    console.log('Connected to MongoDB');

    const facultyId = '6a0058ab270d3f878ca4410a'; // S.G. Teli

    // Find all assignments for this faculty
    const assignments = await Assignment.find({ facultyId });
    console.log(`Found ${assignments.length} assignments for S.G. Teli`);

    // We want to keep 2. 
    // Let's identify the ones we want to keep by title and content
    let keepIds = [];
    
    // Find the best "Assignment1"
    const a1 = assignments.find(a => a.title === 'Assignment1' && a.instructions.includes('pdf'));
    if (a1) keepIds.push(a1._id);

    // Find the best "Assignment2"
    const a2 = assignments.find(a => a.title === 'Assignment2' && a.instructions.includes('pdf'));
    if (a2) keepIds.push(a2._id);

    if (keepIds.length < 2) {
        console.log('Could not find both Assignment1 and Assignment2 with "pdf" in instructions. Keeping first two instead.');
        keepIds = assignments.slice(0, 2).map(a => a._id);
    }

    console.log('Keeping IDs:', keepIds);

    const result = await Assignment.deleteMany({
        facultyId,
        _id: { $nin: keepIds }
    });

    console.log(`Deleted ${result.deletedCount} duplicate assignments.`);

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

cleanupAssignments();
