'use client';

interface ResultPanelProps {
    status: 'success' | 'error';
    message: string;
}

export default function ResultPanel({ status, message }: ResultPanelProps) {
    const isSuccess = status === 'success';

    return (
        <div className={`result-panel ${status}`} role="alert" aria-live="polite">
            <div className="result-icon">{isSuccess ? '✅' : '❌'}</div>
            <div>
                <p className="result-title">{isSuccess ? 'Report Sent!' : 'Something went wrong'}</p>
                <p className="result-body">{message}</p>
            </div>
        </div>
    );
}
