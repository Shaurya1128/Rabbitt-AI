require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');
const { globalLimiter } = require('./middleware/rateLimiter');
const uploadRouter = require('./routes/upload');
const config = require('./config');

const app = express();

// ── Security headers ──────────────────────────────────────────────────────────
app.use(
    helmet({
        crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
);

// ── CORS ──────────────────────────────────────────────────────────────────────
app.use(
    cors({
        origin: (origin, callback) => {
            // Allow requests with no origin (curl, Postman, server-to-server)
            if (!origin) return callback(null, true);
            if (config.allowedOrigins.includes(origin)) {
                return callback(null, true);
            }
            callback(new Error(`CORS: Origin ${origin} not allowed.`));
        },
        methods: ['GET', 'POST', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    })
);

// ── Global rate limiter ────────────────────────────────────────────────────────
app.use(globalLimiter);

// ── Body parsers ───────────────────────────────────────────────────────────────
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// ── Swagger UI ─────────────────────────────────────────────────────────────────
app.use(
    '/api-docs',
    swaggerUi.serve,
    swaggerUi.setup(swaggerSpec, {
        customSiteTitle: 'Sales Insight API Docs',
        customCss: `
      .topbar { background: linear-gradient(135deg, #667eea, #764ba2) !important; }
      .topbar-wrapper img { display: none; }
      .topbar-wrapper::before { content: '📊 Sales Insight Automator'; color: white; font-weight: bold; font-size: 18px; }
    `,
    })
);

// Expose raw OpenAPI JSON for tooling
app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
});

// ── API routes ─────────────────────────────────────────────────────────────────
app.use('/api', uploadRouter);

// ── 404 handler ────────────────────────────────────────────────────────────────
app.use((req, res) => {
    res.status(404).json({ success: false, error: 'Route not found.' });
});

// ── Global error handler ───────────────────────────────────────────────────────
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
    console.error('[global-error]', err.message);
    res.status(500).json({ success: false, error: 'Internal server error.' });
});

// ── Start server ───────────────────────────────────────────────────────────────
app.listen(config.port, () => {
    console.log(`✅ Server running at http://localhost:${config.port}`);
    console.log(`📚 Swagger docs at  http://localhost:${config.port}/api-docs`);
});

module.exports = app;
