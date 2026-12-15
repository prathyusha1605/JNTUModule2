const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const Contact = require('../models/Contact');
const { authenticate, adminOnly } = require('../middleware/auth');

router.post('/', [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Enter your name.'),
  body('email').isEmail().withMessage('Enter a valid email.'),
  body('subject').trim().notEmpty().withMessage('Subject is required.'),
  body('message').trim().isLength({ min: 5, max: 2000 }).withMessage('Message must be 5–2000 characters.')
], async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg });
    const contact = await Contact.create(req.body);
    res.status(201).json({ message: 'Your message has been sent.', contact });
  } catch (err) { next(err); }
});

router.get('/', authenticate, adminOnly, async (req, res, next) => {
  try { res.json(await Contact.find().sort({ createdAt: -1 })); }
  catch (err) { next(err); }
});

module.exports = router;
