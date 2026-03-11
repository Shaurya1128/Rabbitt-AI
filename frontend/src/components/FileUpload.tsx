'use client';

import { useState, useCallback, useRef, DragEvent, ChangeEvent } from 'react';

interface FileUploadProps {
    onFileChange: (file: File | null) => void;
    disabled?: boolean;
}

const ACCEPTED_TYPES = ['.csv', '.xlsx', '.xls'];
const MAX_SIZE_MB = 10;

export default function FileUpload({ onFileChange, disabled }: FileUploadProps) {
    const [file, setFile] = useState<File | null>(null);
    const [dragOver, setDragOver] = useState(false);
    const [fileError, setFileError] = useState('');
    const inputRef = useRef<HTMLInputElement>(null);

    const validateAndSet = useCallback(
        (incoming: File | undefined | null) => {
            if (!incoming) return;
            setFileError('');

            const ext = '.' + incoming.name.split('.').pop()?.toLowerCase();
            if (!ACCEPTED_TYPES.includes(ext)) {
                setFileError(`Invalid file type. Please upload ${ACCEPTED_TYPES.join(', ')}`);
                return;
            }
            if (incoming.size > MAX_SIZE_MB * 1024 * 1024) {
                setFileError(`File exceeds ${MAX_SIZE_MB} MB limit.`);
                return;
            }

            setFile(incoming);
            onFileChange(incoming);
        },
        [onFileChange]
    );

    const handleDrop = useCallback(
        (e: DragEvent<HTMLDivElement>) => {
            e.preventDefault();
            setDragOver(false);
            validateAndSet(e.dataTransfer.files[0]);
        },
        [validateAndSet]
    );

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
        validateAndSet(e.target.files?.[0]);
    };

    const removeFile = () => {
        setFile(null);
        setFileError('');
        onFileChange(null);
        if (inputRef.current) inputRef.current.value = '';
    };

    const formatSize = (bytes: number) =>
        bytes < 1024 * 1024
            ? `${(bytes / 1024).toFixed(1)} KB`
            : `${(bytes / (1024 * 1024)).toFixed(2)} MB`;

    const cls = [
        'dropzone',
        dragOver ? 'drag-over' : '',
        file ? 'has-file' : '',
    ]
        .filter(Boolean)
        .join(' ');

    return (
        <div>
            <div
                className={cls}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => !file && inputRef.current?.click()}
                role="button"
                tabIndex={0}
                aria-label="File upload drop zone"
                onKeyDown={(e) => e.key === 'Enter' && !file && inputRef.current?.click()}
            >
                <input
                    ref={inputRef}
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={handleChange}
                    disabled={disabled || !!file}
                    aria-label="Upload sales data file"
                    id="file-input"
                    style={{ display: 'none' }}
                />

                {!file ? (
                    <>
                        <div className="dropzone-icon">📁</div>
                        <p className="dropzone-title">
                            {dragOver ? 'Drop your file here!' : 'Drag & drop or click to upload'}
                        </p>
                        <p className="dropzone-sub">Supports .csv, .xlsx, .xls · Max {MAX_SIZE_MB} MB</p>
                    </>
                ) : (
                    <>
                        <div className="dropzone-icon" style={{ background: 'linear-gradient(135deg,#48bb78,#38a169)' }}>✅</div>
                        <div className="file-chip">
                            <span>📄</span>
                            <span>{file.name}</span>
                            <span style={{ opacity: 0.6 }}>({formatSize(file.size)})</span>
                            <button
                                className="file-chip-remove"
                                onClick={(e) => { e.stopPropagation(); removeFile(); }}
                                aria-label="Remove file"
                                type="button"
                            >
                                ✕
                            </button>
                        </div>
                    </>
                )}
            </div>

            {fileError && (
                <p style={{ color: 'var(--error)', fontSize: '13px', marginTop: '8px', fontWeight: 500 }}>
                    ⚠️ {fileError}
                </p>
            )}
        </div>
    );
}
