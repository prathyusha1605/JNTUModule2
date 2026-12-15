function notFound(req, res, next) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

function errorHandler(err, req, res, next) {
  console.error(err);
  if (err.name === 'ValidationError') {
    return res.status(400).json({ message: err.message });
  }
  if (err.code === 11000) {
    return res.status(409).json({ message: 'A record with this value already exists.' });
  }
  res.status(err.status || 500).json({
    message: err.status ? err.message : 'Server error. Please try again.'
  });
}

module.exports = { notFound, errorHandler };
