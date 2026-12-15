const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const Result = require('../models/Result');
const Exam = require('../models/Exam');
const { authenticate, adminOnly } = require('../middleware/auth');

router.use(authenticate);

router.post('/submit', [
  body('examId').isMongoId().withMessage('Invalid exam.'),
  body('answers').isArray().withMessage('Answers must be an array.')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
    const exam = await Exam.findById(req.body.examId);
    if (!exam || !exam.published) return res.status(404).json({ message: 'Exam not found.' });
    if (req.body.answers.length !== exam.questions.length) {
      return res.status(400).json({ message: 'Please submit an answer for every question.' });
    }
    const answers = req.body.answers.map(Number);
    const score = exam.questions.reduce((total, q, i) => total + (answers[i] === q.correctAnswer ? 1 : 0), 0);
    const result = await Result.create({
      student: req.user.id, exam: exam._id, score,
      totalMarks: exam.questions.length, answers
    });
    res.status(201).json({ message: 'Exam submitted successfully.', result });
  } catch (err) { next(err); }
});

router.get('/mine', async (req, res, next) => {
  try {
    const results = await Result.find({ student: req.user.id }).populate('exam', 'title').sort({ createdAt: -1 });
    res.json(results);
  } catch (err) { next(err); }
});

router.get('/', adminOnly, async (req, res, next) => {
  try {
    const results = await Result.find().populate('student', 'name email').populate('exam', 'title').sort({ createdAt: -1 });
    res.json(results);
  } catch (err) { next(err); }
});

module.exports = router;
