const { GoogleGenerativeAI } = require('@google/generative-ai');
const config = require('../config');

const genAI = new GoogleGenerativeAI(config.geminiApiKey);

/**
 * Converts a flat array of row objects to a compact markdown table string.
 * Limits to first 50 rows to keep prompt size manageable.
 */
function toMarkdownTable(rows) {
    if (!rows || rows.length === 0) return 'No data rows found.';

    const sample = rows.slice(0, 50);
    const headers = Object.keys(sample[0]);
    const headerRow = `| ${headers.join(' | ')} |`;
    const divider = `| ${headers.map(() => '---').join(' | ')} |`;
    const dataRows = sample
        .map((r) => `| ${headers.map((h) => String(r[h] ?? '')).join(' | ')} |`)
        .join('\n');

    return `${headerRow}\n${divider}\n${dataRows}`;
}

/**
 * Computes basic numeric statistics for columns that look like numbers.
 */
function computeStats(rows) {
    if (!rows || rows.length === 0) return '';

    const headers = Object.keys(rows[0]);
    const stats = [];

    for (const h of headers) {
        const numericVals = rows
            .map((r) => parseFloat(r[h]))
            .filter((v) => !isNaN(v));
        if (numericVals.length > 0) {
            const sum = numericVals.reduce((a, b) => a + b, 0);
            const avg = sum / numericVals.length;
            const max = Math.max(...numericVals);
            const min = Math.min(...numericVals);
            stats.push(
                `**${h}**: total=${sum.toFixed(2)}, avg=${avg.toFixed(2)}, min=${min.toFixed(2)}, max=${max.toFixed(2)}`
            );
        }
    }

    return stats.length > 0 ? stats.join('\n') : 'No numeric columns detected.';
}

/**
 * Generates an AI-powered professional sales narrative from parsed CSV/Excel data.
 * @param {Array<Object>} rows - Array of row objects from the uploaded file.
 * @param {string} fileName - Original filename for context.
 * @returns {Promise<string>} AI-generated summary text.
 */
async function summarizeSalesData(rows, fileName) {
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

    const tableMarkdown = toMarkdownTable(rows);
    const statsMarkdown = computeStats(rows);

    const prompt = `You are a senior sales analyst writing an executive summary report.

You have been given sales data from the file: "${fileName}"
Total records: ${rows.length}

## Data Sample (first 50 rows):
${tableMarkdown}

## Key Statistics:
${statsMarkdown}

## Your Task:
Write a **professional, well-structured sales insight report** in HTML format. The report must include:

1. **Executive Summary** - A 2-3 sentence high-level overview of the data.
2. **Key Performance Highlights** - Bullet points of the most important metrics and trends observed.
3. **Top Performers** - Identify any standout products, regions, sales reps, or categories if visible in the data.
4. **Areas of Concern** - Any underperforming areas, anomalies, or risks noted.
5. **Actionable Recommendations** - 3-5 concrete, data-driven recommendations for sales leadership.

Use clear HTML tags (<h2>, <p>, <ul>, <li>, <strong>, <em>) for structure. Be concise, professional, and data-driven.
Do NOT wrap your response in markdown code fences. Return only valid HTML content (no <html>, <head>, or <body> tags).`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
}

module.exports = { summarizeSalesData };
