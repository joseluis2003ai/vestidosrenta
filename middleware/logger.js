// middleware/logger.js
const requestLogger = (req, res, next) => {
    console.log(`📨 ${req.method} ${req.url}`);
    console.log('📦 Headers:', req.headers);
    console.log('📦 Body:', req.body);
    console.log('📦 Query:', req.query);
    console.log('---');
    next();
};

module.exports = requestLogger;