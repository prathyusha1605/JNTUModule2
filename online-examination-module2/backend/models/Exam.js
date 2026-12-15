const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  text: { type: String, required: true, trim: true },
  options: {
    type: [String], validate: v => Array.isArray(v) && v.length >= 2
  },
  correctAnswer: { type: Number, required: true, min: 0 }
});

const examSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  durationMinutes: { type: Number, default: 30, min: 1 },
  totalMarks: { type: Number, default: 0 },
  published: { type: Boolean, default: true },
  questions: { type: [questionSchema], default: [] }
}, { timestamps: true });

examSchema.pre('save', function() {
  this.totalMarks = this.questions.length;
});

module.exports = mongoose.model('Exam', examSchema);
