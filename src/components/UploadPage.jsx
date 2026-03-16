import React, { useState, useRef } from 'react';
import Papa from 'papaparse';

export default function UploadPage({ onFileLoaded }) {
    const [isDragging, setIsDragging] = useState(false);
    const fileInputRef = useRef(null);

    const ALLOWED_EXTENSIONS = ['.csv', '.json'];

    function isValidFile(file) {
        const ext = '.' + file.name.split('.').pop().toLowerCase();
        return ALLOWED_EXTENSIONS.includes(ext);
    }

    function handleFile(file) {
        if (!isValidFile(file)) {
            alert('Please upload a CSV or JSON file.');
            return;
        }

        const ext = file.name.split('.').pop().toLowerCase();

        if (ext === 'csv') {
            Papa.parse(file, {
                complete(results) {
                    // results.data is a 2D array (first row = headers)
                    const rows = results.data.filter(
                        (row) => row.length > 1 || (row.length === 1 && row[0].trim() !== '')
                    );
                    if (rows.length >= 2) {
                        onFileLoaded({ file, data: rows });
                    } else {
                        alert('The file appears to be empty or has no data rows.');
                    }
                },
                error() {
                    alert('Could not parse the CSV file. Please try again.');
                },
            });
        } else if (ext === 'json') {
            const reader = new FileReader();
            reader.onload = (e) => {
                try {
                    const json = JSON.parse(e.target.result);
                    if (Array.isArray(json) && json.length > 0) {
                        const headers = Object.keys(json[0]);
                        const rows = json.map((obj) => headers.map((h) => String(obj[h] ?? '')));
                        onFileLoaded({ file, data: [headers, ...rows] });
                    } else {
                        alert('JSON file must contain an array of objects.');
                    }
                } catch {
                    alert('Invalid JSON file.');
                }
            };
            reader.onerror = () => alert('Could not read the file. Please try again.');
            reader.readAsText(file);
        }
    }

    function handleDragOver(e) {
        e.preventDefault();
        setIsDragging(true);
    }

    function handleDragLeave(e) {
        e.preventDefault();
        setIsDragging(false);
    }

    function handleDrop(e) {
        e.preventDefault();
        setIsDragging(false);
        if (e.dataTransfer.files.length) {
            handleFile(e.dataTransfer.files[0]);
        }
    }

    function handleBrowseClick(e) {
        e.preventDefault();
        e.stopPropagation();
        fileInputRef.current?.click();
    }

    function handleInputChange(e) {
        if (e.target.files.length) {
            handleFile(e.target.files[0]);
        }
    }

    return (
        <div className="upload-page">
            <h1 className="upload-page__title">Upload Your Dataset</h1>
            <p className="upload-page__subtitle">
                Drop your CSV or JSON file here and let our AI-powered cleaning engine
                transform your data
            </p>

            <div
                className={`dropzone${isDragging ? ' dropzone--drag-over' : ''}`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
            >
                <div className="dropzone__icon">
                    <svg
                        width="28"
                        height="28"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="17 8 12 3 7 8" />
                        <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                </div>

                <span className="dropzone__text">Drag &amp; drop your dataset</span>

                <span className="dropzone__browse">
                    or{' '}
                    <a href="#" onClick={handleBrowseClick}>
                        browse files
                    </a>
                </span>

                <div className="dropzone__formats">
                    <span className="dropzone__format-badge">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                            <polyline points="14 2 14 8 20 8" />
                        </svg>
                        CSV
                    </span>
                    <span className="dropzone__format-badge">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                            <polyline points="14 2 14 8 20 8" />
                        </svg>
                        JSON
                    </span>
                </div>

                <input
                    ref={fileInputRef}
                    type="file"
                    className="dropzone__file-input"
                    accept=".csv,.json"
                    onChange={handleInputChange}
                />
            </div>
        </div>
    );
}
