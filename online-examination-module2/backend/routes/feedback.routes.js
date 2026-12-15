const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const Feedback = require('../models/Feedback');
const { authenticate, adminOnly } = require('../middleware/auth');

router.post('/', authenticate, [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be from 1 to 5.'),
  body('comments').optional().isLength({ max: 1000 }).withMessage('Comments are too long.')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
    const feedback = await Feedback.create({
      student: req.user.id, rating: Number(req.body.rating), comments: req.body.comments || ''
    });
    res.status(201).json({ message: 'Thank you for your feedback.', feedback });
  } catch (err) { next(err); }
});

router.get('/', authenticate, adminOnly, async (req, res, next) => {
  try {
    res.json(await Feedback.find().populate('student', 'name email').sort({ createdAt: -1 }));
  } catch (err) { next(err); }
});

module.exports = router;
