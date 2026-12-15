require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Exam = require('./models/Exam');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  const email = (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'Admin@12345';
  const existingAdmin = await User.findOne({ email });
  if (!existingAdmin) {
    await User.create({
      name: process.env.ADMIN_NAME || 'Project Admin',
      email, password: await bcrypt.hash(password, 12), role: 'admin'
    });
    console.log(`Admin created: ${email}`);
  } else {
    console.log(`Admin already exists: ${email}`);
  }

  if (await Exam.countDocuments() === 0) {
    await Exam.create({
      title: 'Web Development Basics',
      description: 'Sample multiple-choice examination.',
      durationMinutes: 15,
      published: true,
      questions: [
        { text: 'Which language is used to structure a web page?', options: ['HTML', 'CSS', 'SQL', 'Python'], correctAnswer: 0 },
        { text: 'Which technology is commonly used to style web pages?', options: ['Node.js', 'CSS', 'MongoDB', 'Express'], correctAnswer: 1 },
        { text: 'Which HTTP method is commonly used to create a record?', options: ['GET', 'DELETE', 'POST', 'HEAD'], correctAnswer: 2 }
      ]
    });
    console.log('Sample exam created.');
  }
  await mongoose.disconnect();
}

seed().catch(err => { console.error(err); process.exit(1); });
