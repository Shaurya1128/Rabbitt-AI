const express = require('express');
const multer = require('multer');
const path = require('path');
const { parse } = require('csv-parse/sync');
const XLSX = require('xlsx');
const { validateUpload } = require('../middleware/validate');
const { uploadLimiter } = require('../middleware/rateLimiter');
const { summarizeSalesData } = require('../services/llmService');
const { sendSummaryEmail } = require('../services/emailService');
const config = require('../config');

const router = express.Router();

// ── Multer config (memory storage — no files written to disk) ─────────────────
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: config.maxFileSizeMB * 1024 * 1024 },
});

/**
 * @swagger
 * /api/upload:
 *   post:
 *     summary: Upload a sales CSV/Excel file and receive an AI summary via email
 *     tags: [Upload]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *               - email
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: CSV or Excel file (.csv, .xlsx, .xls). Max 10 MB.
 *               email:
 *                 type: string
 *                 format: email
 *                 description: Recipient email address for the AI summary.
 *     responses:
 *       200:
 *         description: Summary generated and emailed successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       400:
 *         description: Validation error (invalid file, email, or size)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       429:
 *         description: Rate limit exceeded
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error (LLM or email failure)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post(
    '/upload',
    uploadLimiter,
    upload.single('file'),
    validateUpload,
    async (req, res) => {
        try {
            const { file, validatedEmail } = req;
            const fileName = file.originalname;
            const ext = path.extname(fileName).toLowerCase();

            // ── Parse file ─────────────────────────────────────────────────────────
            let rows;
            if (ext === '.csv') {
                rows = parse(file.buffer.toString('utf8'), {
                    columns: true,
                    skip_empty_lines: true,
                    trim: true,
                });
            } else {
                // Excel: .xlsx or .xls
                const workbook = XLSX.read(file.buffer, { type: 'buffer' });
                const sheetName = workbook.SheetNames[0];
                rows = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
            }

            if (!rows || rows.length === 0) {
                return res.status(400).json({
                    success: false,
                    error: 'The uploaded file contains no data rows.',
                });
            }

            // ── Generate AI summary ────────────────────────────────────────────────
            const summary = await summarizeSalesData(rows, fileName);

            // ── Send email ─────────────────────────────────────────────────────────
            await sendSummaryEmail(validatedEmail, summary, fileName);

            return res.status(200).json({
                success: true,
                message: `Sales insight report generated and sent to ${validatedEmail}`,
            });
        } catch (err) {
            console.error('[upload] Error:', err.message);
            return res.status(500).json({
                success: false,
                error: 'Failed to process file. Please try again.',
            });
        }
    }
);

/**
 * @swagger
 * /api/health:
 *   get:
 *     summary: Health check endpoint
 *     tags: [Health]
 *     responses:
 *       200:
 *         description: API is running
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: ok
 *                 timestamp:
 *                   type: string
 *                   example: "2024-03-11T11:00:00.000Z"
 */
router.get('/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

module.exports = router;
