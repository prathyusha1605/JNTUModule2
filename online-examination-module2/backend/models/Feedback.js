const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comments: { type: String, trim: true, maxlength: 1000, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Feedback', feedbackSchema);
