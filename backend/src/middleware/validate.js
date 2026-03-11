const Joi = require('joi');
const path = require('path');
const config = require('../config');

const ALLOWED_EXTENSIONS = ['.csv', '.xlsx', '.xls'];
const ALLOWED_MIMETYPES = [
    'text/csv',
    'application/csv',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'text/plain', // some OS report CSV as text/plain
    'application/octet-stream', // fallback MIME
];

const emailSchema = Joi.string().email({ tlds: { allow: false } }).required();

/**
 * Validates the uploaded file (extension + size) and the recipient email.
 * Attaches a clean `req.validatedEmail` for downstream use.
 */
function validateUpload(req, res, next) {
    // ── 1. File presence ───────────────────────────────────────────────────────
    if (!req.file) {
        return res
            .status(400)
            .json({ success: false, error: 'No file uploaded.' });
    }

    // ── 2. Extension check ─────────────────────────────────────────────────────
    const ext = path.extname(req.file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
        return res.status(400).json({
            success: false,
            error: `Invalid file type. Allowed: ${ALLOWED_EXTENSIONS.join(', ')}`,
        });
    }

    // ── 3. MIME type check ─────────────────────────────────────────────────────
    if (!ALLOWED_MIMETYPES.includes(req.file.mimetype)) {
        return res.status(400).json({
            success: false,
            error: 'File MIME type not recognised as CSV or Excel.',
        });
    }

    // ── 4. File size check ─────────────────────────────────────────────────────
    const maxBytes = config.maxFileSizeMB * 1024 * 1024;
    if (req.file.size > maxBytes) {
        return res.status(400).json({
            success: false,
            error: `File too large. Maximum size is ${config.maxFileSizeMB} MB.`,
        });
    }

    // ── 5. Email validation ────────────────────────────────────────────────────
    const { error, value } = emailSchema.validate(req.body.email);
    if (error) {
        return res
            .status(400)
            .json({ success: false, error: 'Invalid recipient email address.' });
    }

    req.validatedEmail = value;
    next();
}

module.exports = { validateUpload };
