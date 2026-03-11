const rateLimit = require('express-rate-limit');

/**
 * Rate limiter: 10 requests per minute per IP for the upload endpoint.
 * Helps prevent abuse and DoS attacks.
 */
const uploadLimiter = rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        error: 'Too many requests from this IP. Please try again after 1 minute.',
    },
});

/**
 * Strict global limiter: 100 requests per 15 minutes per IP.
 */
const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        success: false,
        error: 'Too many requests. Please slow down.',
    },
});

module.exports = { uploadLimiter, globalLimiter };
