const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const Exam = require('../models/Exam');
const { authenticate, adminOnly } = require('../middleware/auth');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
  next();
};

const examRules = [
  body('title').trim().notEmpty().withMessage('Exam title is required.'),
  body('questions').isArray({ min: 1 }).withMessage('Add at least one question.'),
  body('questions.*.text').trim().notEmpty().withMessage('Every question needs text.'),
  body('questions.*.options').isArray({ min: 2 }).withMessage('Each question needs at least two options.'),
  body('questions.*.correctAnswer').isInt({ min: 0 }).withMessage('Select a valid correct option.')
];

router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const exams = await Exam.find(req.user.role === 'admin' ? {} : { published: true }).sort({ createdAt: -1 });
    res.json(exams);
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const exam = await Exam.findById(req.params.id);
    if (!exam || (req.user.role !== 'admin' && !exam.published)) return res.status(404).json({ message: 'Exam not found.' });
    res.json(exam);
  } catch (err) { next(err); }
});

router.post('/', adminOnly, examRules, validate, async (req, res, next) => {
  try { res.status(201).json(await Exam.create(req.body)); }
  catch (err) { next(err); }
});

router.put('/:id', adminOnly, examRules, validate, async (req, res, next) => {
  try {
    const exam = await Exam.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!exam) return res.status(404).json({ message: 'Exam not found.' });
    res.json(exam);
  } catch (err) { next(err); }
});

router.delete('/:id', adminOnly, async (req, res, next) => {
  try {
    const exam = await Exam.findByIdAndDelete(req.params.id);
    if (!exam) return res.status(404).json({ message: 'Exam not found.' });
    res.json({ message: 'Exam deleted.' });
  } catch (err) { next(err); }
});

module.exports = router;
