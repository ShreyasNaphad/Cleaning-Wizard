import React, { useMemo, useEffect } from 'react';
import Papa from 'papaparse';

/* ── Label map for human-readable names ── */
const OP_META = {
    remove_duplicates: { title: 'Remove Duplicates', desc: 'Remove identical rows from the dataset' },
    drop_missing: { title: 'Drop Missing Values', desc: 'Remove rows with missing values' },
    fill_missing: { title: 'Fill Missing Values', desc: 'Replace missing values with mean/mode' },
    normalize: { title: 'Normalize Data', desc: 'Apply min-max normalization to numeric columns' },
    remove_outliers: { title: 'Remove Outliers', desc: 'Remove statistical outliers using IQR method' },
    encode_categories: { title: 'Encode Categories', desc: 'Convert categorical variables to numeric' },
};

/* ── Helpers ── */
function isEmpty(v) {
    if (v === undefined || v === null) return true;
    const s = v.toString().trim().toLowerCase();
    return s === '' || s === 'null' || s === 'nan';
}

function isNumericCol(rows, colIdx) {
    let numCount = 0;
    let total = 0;
    for (const row of rows) {
        if (isEmpty(row[colIdx])) continue;
        total++;
        if (!isNaN(Number(row[colIdx]))) numCount++;
    }
    return total > 0 && numCount / total > 0.5;
}

function mean(arr) {
    const nums = arr.filter((v) => !isEmpty(v) && !isNaN(Number(v))).map(Number);
    return nums.length ? nums.reduce((a, b) => a + b, 0) / nums.length : 0;
}

function mode(arr) {
    const freq = {};
    let best = '', bestCount = 0;
    for (const v of arr) {
        if (isEmpty(v)) continue;
        const s = v.toString().trim();
        freq[s] = (freq[s] || 0) + 1;
        if (freq[s] > bestCount) { best = s; bestCount = freq[s]; }
    }
    return best;
}

/* ── Apply cleaning operations ── */
function applyOperations(headers, rawRows, selectedOps) {
    let rows = rawRows.map((r) => [...r]); // deep copy
    const applied = [];

    // Determine column types once
    const numericCols = headers.map((_, i) => isNumericCol(rows, i));

    // 1. Remove Duplicates
    if (selectedOps.includes('remove_duplicates')) {
        const seen = new Set();
        const deduped = [];
        for (const row of rows) {
            const key = JSON.stringify(row);
            if (!seen.has(key)) { seen.add(key); deduped.push(row); }
        }
        rows = deduped;
        applied.push('remove_duplicates');
    }

    // 2. Fill Missing Values
    if (selectedOps.includes('fill_missing')) {
        const fills = headers.map((_, i) => {
            const colVals = rows.map((r) => r[i]);
            return numericCols[i] ? mean(colVals) : mode(colVals);
        });
        rows = rows.map((row) =>
            row.map((v, i) => (isEmpty(v) ? (numericCols[i] ? fills[i].toString() : fills[i]) : v))
        );
        applied.push('fill_missing');
    }

    // 3. Drop Missing Values
    if (selectedOps.includes('drop_missing')) {
        rows = rows.filter((row) => !row.some((v) => isEmpty(v)));
        applied.push('drop_missing');
    }

    // 4. Normalize Data (min-max)
    if (selectedOps.includes('normalize')) {
        headers.forEach((_, i) => {
            if (!numericCols[i]) return;
            const vals = rows.map((r) => Number(r[i])).filter((n) => !isNaN(n));
            const min = Math.min(...vals);
            const max = Math.max(...vals);
            const range = max - min || 1;
            rows.forEach((r) => {
                if (!isNaN(Number(r[i]))) {
                    r[i] = ((Number(r[i]) - min) / range).toFixed(4);
                }
            });
        });
        applied.push('normalize');
    }

    // 5. Remove Outliers (IQR)
    if (selectedOps.includes('remove_outliers')) {
        headers.forEach((_, i) => {
            if (!numericCols[i]) return;
            const vals = rows.map((r) => Number(r[i])).filter((n) => !isNaN(n)).sort((a, b) => a - b);
            if (vals.length < 4) return;
            const q1 = vals[Math.floor(vals.length * 0.25)];
            const q3 = vals[Math.floor(vals.length * 0.75)];
            const iqr = q3 - q1;
            const lo = q1 - 1.5 * iqr;
            const hi = q3 + 1.5 * iqr;
            rows = rows.filter((r) => {
                const n = Number(r[i]);
                return isNaN(n) || (n >= lo && n <= hi);
            });
        });
        applied.push('remove_outliers');
    }

    // 6. Encode Categories (label encode)
    if (selectedOps.includes('encode_categories')) {
        headers.forEach((_, i) => {
            if (numericCols[i]) return;
            const labels = {};
            let counter = 0;
            rows.forEach((r) => {
                const s = (r[i] ?? '').toString().trim();
                if (!(s in labels)) { labels[s] = counter++; }
                r[i] = labels[s].toString();
            });
        });
        applied.push('encode_categories');
    }

    return { cleanedRows: rows, applied };
}

/* ═══════════════════════════════════════════ */
export default function DownloadPage({ file, data, selectedOps, onStartOver }) {
    const headers = data[0];
    const originalRows = data.slice(1);

    const { cleanedRows, applied } = useMemo(
        () => applyOperations(headers, originalRows, selectedOps),
        [data, selectedOps, headers, originalRows]
    );

    const removedCount = originalRows.length - cleanedRows.length;
    const pct = originalRows.length > 0
        ? Math.round((cleanedRows.length / originalRows.length) * 100)
        : 100;

    /* Download handler */
    function handleDownload() {
        const csvData = [headers, ...cleanedRows];
        const csv = Papa.unparse(csvData);
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const baseName = file?.name?.replace(/\.[^.]+$/, '') || 'dataset';
        a.href = url;
        a.download = `${baseName}_cleaned.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    return (
        <div className="download-page">
            {/* ── Success Banner ── */}
            <div className="success-banner">
                <div className="success-banner__left">
                    <div className="success-banner__icon">
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                            <polyline points="22 4 12 14.01 9 11.01" />
                        </svg>
                    </div>
                    <div>
                        <h2 className="success-banner__title">Data Cleaning Complete!</h2>
                        <p className="success-banner__text">Your dataset has been successfully cleaned and is ready for download.</p>
                    </div>
                </div>
                <div className="success-banner__actions">
                    <button className="btn btn--white-outline" onClick={onStartOver}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="1 4 1 10 7 10" />
                            <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
                        </svg>
                        Start Over
                    </button>
                    <button className="btn btn--white-filled" onClick={handleDownload}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="7 10 12 15 17 10" />
                            <line x1="12" y1="15" x2="12" y2="3" />
                        </svg>
                        Download CSV
                    </button>
                </div>
            </div>

            {/* ── Two-Column Info ── */}
            <div className="download-grid">
                {/* Before vs After */}
                <div className="download-card">
                    <div className="download-card__header">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" />
                        </svg>
                        <h3>Before vs After</h3>
                    </div>

                    <div className="compare-boxes">
                        <div className="compare-box compare-box--red">
                            <span className="compare-box__label">Original</span>
                            <span className="compare-box__value">{originalRows.length.toLocaleString()}</span>
                            <span className="compare-box__unit">rows</span>
                        </div>
                        <div className="compare-box compare-box--green">
                            <span className="compare-box__label">Cleaned</span>
                            <span className="compare-box__value">{cleanedRows.length.toLocaleString()}</span>
                            <span className="compare-box__unit">rows</span>
                        </div>
                    </div>

                    <div className="progress-section">
                        <div className="progress-section__row">
                            <span className="progress-section__label">Rows Processed</span>
                            <span className="progress-section__removed">{removedCount} removed</span>
                        </div>
                        <div className="progress-bar">
                            <div className="progress-bar__fill" style={{ width: `${pct}%` }} />
                        </div>
                    </div>
                </div>

                {/* Operations Applied */}
                <div className="download-card">
                    <h3 className="download-card__title">Operations Applied</h3>
                    <div className="ops-list">
                        {applied.map((opId, idx) => {
                            const meta = OP_META[opId] || { title: opId, desc: '' };
                            return (
                                <div className="ops-list__item" key={opId}>
                                    <div className="ops-list__icon">
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                                            <polyline points="22 4 12 14.01 9 11.01" />
                                        </svg>
                                    </div>
                                    <div className="ops-list__content">
                                        <span className="ops-list__title">{meta.title}</span>
                                        <span className="ops-list__desc">{meta.desc}</span>
                                    </div>
                                    <span className="ops-list__step">Step {idx + 1}</span>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        </div>
    );
}
