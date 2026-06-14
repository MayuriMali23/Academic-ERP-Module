const mongoose = require('mongoose');

const mongoURI = 'mongodb://localhost:27017/cimdr_erp';

async function updateSubjects() {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(mongoURI);
    console.log('Connected successfully!');

    // Define temporary schema to avoid model compilation issues
    const SubjectSchema = new mongoose.Schema({
      name: String,
      code: String,
      semester: Number
    }, { collection: 'subjects' });

    const Subject = mongoose.models.Subject || mongoose.model('Subject', SubjectSchema);

    // Update subjects: set semester to 2 for all subjects where semester is 1 or matching the codes
    console.log('Updating MCA subjects to Semester 2...');
    const result = await Subject.updateMany(
      { semester: 1 },
      { $set: { semester: 2 } }
    );

    console.log(`Successfully updated ${result.modifiedCount} subjects to Semester 2!`);
    
    // Check all subjects currently
    const allSubjects = await Subject.find({});
    console.log('\nCurrent subjects state in database:');
    allSubjects.forEach(s => {
      console.log(`- ${s.name} (${s.code}): Semester ${s.semester}`);
    });

  } catch (err) {
    console.error('Error updating database:', err);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB.');
    process.exit(0);
  }
}

updateSubjects();
