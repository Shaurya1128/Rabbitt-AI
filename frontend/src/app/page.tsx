'use client';

import { useState, FormEvent } from 'react';
import FileUpload from '@/components/FileUpload';
import ResultPanel from '@/components/ResultPanel';

type ResultState = { status: 'success' | 'error'; message: string } | null;

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export default function HomePage() {
    const [file, setFile] = useState<File | null>(null);
    const [email, setEmail] = useState('');
    const [emailError, setEmailError] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<ResultState>(null);

    const validateEmail = (val: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setResult(null);

        // Client-side validation
        if (!file) return;
        if (!validateEmail(email)) {
            setEmailError('Please enter a valid email address.');
            return;
        }
        setEmailError('');

        const formData = new FormData();
        formData.append('file', file);
        formData.append('email', email);

        setLoading(true);
        try {
            const res = await fetch(`${API_URL}/api/upload`, {
                method: 'POST',
                body: formData,
            });

            const data = await res.json();

            if (res.ok && data.success) {
                setResult({ status: 'success', message: data.message });
                setFile(null);
                setEmail('');
            } else {
                setResult({
                    status: 'error',
                    message: data.error || 'An unexpected error occurred. Please try again.',
                });
            }
        } catch {
            setResult({
                status: 'error',
                message: 'Cannot reach the server. Please check your connection or try again later.',
            });
        } finally {
            setLoading(false);
        }
    };

    const canSubmit = !!file && email.trim() !== '' && !loading;

    return (
        <>
            {/* Animated background orbs */}
            <div className="bg-orbs" aria-hidden="true">
                <div className="orb orb-1" />
                <div className="orb orb-2" />
                <div className="orb orb-3" />
            </div>

            <div className="page-wrapper">
                {/* Header */}
                <header className="header">
                    <div className="header-badge">
                        <span className="dot" />
                        Powered by Google Gemini AI
                    </div>
                    <h1>Sales Insight<br />Automator</h1>
                    <p>
                        Upload your sales data and receive a professional AI-generated
                        narrative summary — delivered straight to your inbox.
                    </p>
                </header>

                {/* Steps */}
                <div className="steps" aria-label="How it works">
                    <div className="step">
                        <span className="step-num">1</span>
                        <span className="step-label">Upload File</span>
                    </div>
                    <div className="step-divider" />
                    <div className="step">
                        <span className="step-num">2</span>
                        <span className="step-label">AI Analysis</span>
                    </div>
                    <div className="step-divider" />
                    <div className="step">
                        <span className="step-num">3</span>
                        <span className="step-label">Email Report</span>
                    </div>
                </div>

                {/* Main card */}
                <main className="card">
                    <form onSubmit={handleSubmit} noValidate aria-label="Sales data upload form">
                        {/* File upload */}
                        <FileUpload onFileChange={setFile} disabled={loading} />

                        {/* Email input */}
                        <div className="form-group">
                            <label className="form-label" htmlFor="email-input">
                                📧 Recipient Email
                            </label>
                            <input
                                id="email-input"
                                className={`form-input${emailError ? ' error-field' : ''}`}
                                type="email"
                                placeholder="you@company.com"
                                value={email}
                                onChange={(e) => {
                                    setEmail(e.target.value);
                                    if (emailError) setEmailError('');
                                }}
                                disabled={loading}
                                autoComplete="email"
                                aria-describedby={emailError ? 'email-error' : undefined}
                                aria-invalid={!!emailError}
                            />
                            {emailError && (
                                <p
                                    id="email-error"
                                    style={{ color: 'var(--error)', fontSize: '13px', marginTop: '8px', fontWeight: 500 }}
                                >
                                    ⚠️ {emailError}
                                </p>
                            )}
                        </div>

                        {/* Submit */}
                        <button
                            id="submit-btn"
                            type="submit"
                            className="btn-submit"
                            disabled={!canSubmit}
                            aria-label="Generate and send report"
                        >
                            {loading ? (
                                <>
                                    <div className="spinner" aria-hidden="true" />
                                    <span>Generating Report…</span>
                                </>
                            ) : (
                                <>
                                    <span>⚡</span>
                                    <span>Generate & Send Report</span>
                                </>
                            )}
                        </button>
                    </form>

                    {/* Result panel */}
                    {result && <ResultPanel status={result.status} message={result.message} />}
                </main>

                {/* Feature cards */}
                <div className="features" aria-label="Features">
                    <div className="feature-item">
                        <div className="feature-emoji">🤖</div>
                        <div className="feature-title">Gemini AI Analysis</div>
                    </div>
                    <div className="feature-item">
                        <div className="feature-emoji">📊</div>
                        <div className="feature-title">CSV & Excel Support</div>
                    </div>
                    <div className="feature-item">
                        <div className="feature-emoji">📨</div>
                        <div className="feature-title">Instant Email Delivery</div>
                    </div>
                    <div className="feature-item">
                        <div className="feature-emoji">🔒</div>
                        <div className="feature-title">Secure & Rate-Limited</div>
                    </div>
                </div>
            </div>
        </>
    );
}
