# 📊 Sales Insight Automator

> Upload a CSV/Excel sales file → AI generates a professional narrative → Summary delivered to your inbox.

**Stack**: Node.js + Express · Next.js 14 · Google Gemini AI · Nodemailer · Docker

[![CI Pipeline](https://github.com/YOUR_USERNAME/sales-insight-automator/actions/workflows/ci.yml/badge.svg)](https://github.com/YOUR_USERNAME/sales-insight-automator/actions/workflows/ci.yml)

---

## 🚀 Quick Start (Docker Compose)

### 1. Clone the repo
```bash
git clone https://github.com/YOUR_USERNAME/sales-insight-automator.git
cd sales-insight-automator
```

### 2. Configure environment
```bash
cp .env.example .env
# Edit .env and fill in your API keys (see Environment Variables section)
```

### 3. Run everything
```bash
docker-compose up --build
```

| Service  | URL |
|----------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:8000 |
| Swagger Docs | http://localhost:8000/api-docs |

---

## 🛠️ Local Development (without Docker)

### Backend
```bash
cd backend
npm install
cp ../.env.example .env   # fill in your keys
npm run dev               # runs on http://localhost:8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev               # runs on http://localhost:3000
```

---

## 🔐 Environment Variables

Copy `.env.example` to `.env` and fill in the values:

| Variable | Description | Example |
|----------|-------------|---------|
| `GEMINI_API_KEY` | Google Gemini API key | `AIza...` |
| `SMTP_HOST` | SMTP server hostname | `smtp.gmail.com` |
| `SMTP_PORT` | SMTP port (587 = TLS) | `587` |
| `SMTP_USER` | SMTP username/email | `you@gmail.com` |
| `SMTP_PASS` | SMTP password or App Password | `abcd efgh ijkl mnop` |
| `EMAIL_FROM` | Sender display name + email | `"Bot <you@gmail.com>"` |
| `MAX_FILE_SIZE_MB` | Max upload size in MB | `10` |
| `ALLOWED_ORIGINS` | Comma-separated CORS origins | `http://localhost:3000` |
| `PORT` | Backend port | `8000` |
| `NEXT_PUBLIC_API_URL` | Backend URL for frontend | `http://localhost:8000` |

### Getting a Gemini API Key
1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Click **Create API Key**
3. Copy it into your `.env`

### Gmail App Password (for SMTP)
1. Enable 2FA on your Google account
2. Go to [App Passwords](https://myaccount.google.com/apppasswords)
3. Generate a password for "Mail" → use it as `SMTP_PASS`

---

## 🔒 Security Measures

| Threat | Mitigation |
|--------|-----------|
| **File type abuse** | Extension whitelist (`.csv`, `.xlsx`, `.xls`) + MIME type validation |
| **Large file DoS** | Hard `MAX_FILE_SIZE_MB` limit enforced server-side (default 10 MB) |
| **API abuse / DDoS** | `express-rate-limit`: 10 uploads/min per IP; 100 requests/15 min globally |
| **CORS abuse** | Explicit origin allowlist via `cors` middleware |
| **Injection attacks** | `Joi` email validation; CSV parsed safely via `csv-parse`; no `eval()` |
| **HTTP header attacks** | `helmet` sets security headers (CSP, HSTS, X-Frame-Options, etc.) |
| **Secrets exposure** | All secrets loaded from `.env`; `.env` in `.gitignore` |
| **Privilege escalation** | Docker containers run as non-root users |
| **XSS in email** | AI output is sandboxed inside a styled HTML email template (no user HTML injection) |

---

## 📁 Project Structure

```
sales-insight-automator/
├── backend/                    # Node.js + Express API
│   ├── src/
│   │   ├── index.js            # App entrypoint (CORS, Helmet, Swagger)
│   │   ├── config.js           # Environment config
│   │   ├── routes/upload.js    # POST /api/upload endpoint
│   │   ├── services/
│   │   │   ├── llmService.js   # Google Gemini integration
│   │   │   └── emailService.js # Nodemailer SMTP
│   │   └── middleware/
│   │       ├── rateLimiter.js  # express-rate-limit
│   │       └── validate.js     # File + email validation
│   ├── swagger.js              # OpenAPI spec
│   └── Dockerfile
├── frontend/                   # Next.js 14 + TypeScript
│   ├── src/app/
│   │   ├── page.tsx            # Main upload page
│   │   ├── layout.tsx          # Root layout + SEO
│   │   └── globals.css         # Dark glassmorphism design
│   ├── src/components/
│   │   ├── FileUpload.tsx      # Drag-and-drop uploader
│   │   └── ResultPanel.tsx     # Success/error feedback
│   └── Dockerfile
├── .github/workflows/ci.yml    # GitHub Actions CI/CD
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## 🔄 CI/CD Pipeline

The GitHub Actions pipeline (`.github/workflows/ci.yml`) triggers on every **push** and **pull request** to `main`:

| Job | What it does |
|-----|-------------|
| `backend-lint` | `npm ci` + ESLint on `backend/src/` |
| `frontend-lint-build` | `npm ci` + ESLint + `next build` |
| `docker-build` | Validates both Dockerfiles build successfully (with layer caching) |

---

## 🌐 Deployment

### Backend → Render
1. Create a new **Web Service** on [Render](https://render.com)
2. Connect your GitHub repo → Set root directory to `backend`
3. Build command: `npm install`; Start command: `node src/index.js`
4. Add all env vars from `.env` in the Render dashboard

### Frontend → Vercel
1. Import your GitHub repo on [Vercel](https://vercel.com)
2. Set root directory to `frontend`
3. Add `NEXT_PUBLIC_API_URL` = your Render backend URL

---

## 📚 API Documentation

Swagger UI is available at `/api-docs` when the backend is running.

**Key endpoint:**

```
POST /api/upload
Content-Type: multipart/form-data

Body:
  file  (binary)  — .csv, .xlsx, or .xls (max 10 MB)
  email (string)  — recipient email address

Response 200:
  { "success": true, "message": "Sales insight report generated and sent to you@example.com" }
```

---

## 📄 License

MIT — see [LICENSE](LICENSE)
