import React, { useMemo } from 'react';
import DatasetExplainer from './DatasetExplainer';

export default function PreviewPage({ file, data, onUploadDifferent, onStartCleaning }) {
    const headers = data[0];
    const rows = data.slice(1);

    /* ---------- computed stats ---------- */
    const stats = useMemo(() => {
        const totalRows = rows.length;
        const totalCols = headers.length;
        const fileSize = file ? (file.size / 1024).toFixed(1) : '0';

        // Detect missing values per column
        const missingByCol = {};
        headers.forEach((col, colIdx) => {
            let count = 0;
            rows.forEach((row) => {
                const val = row[colIdx];
                if (val === undefined || val === null || val.toString().trim() === '' || val.toString().trim().toLowerCase() === 'null' || val.toString().trim().toLowerCase() === 'nan') {
                    count++;
                }
            });
            if (count > 0) missingByCol[col] = count;
        });

        // Detect duplicate rows
        const seen = new Set();
        let duplicates = 0;
        rows.forEach((row) => {
            const key = JSON.stringify(row);
            if (seen.has(key)) duplicates++;
            else seen.add(key);
        });

        const totalIssues = Object.values(missingByCol).reduce((a, b) => a + b, 0) + duplicates;

        return { totalRows, totalCols, fileSize, missingByCol, duplicates, totalIssues };
    }, [data, file, headers, rows]);

    const previewRows = rows.slice(0, 20);

    return (
        <div className="preview-page">
            {/* ── Dataset Overview Card ── */}
            <div className="preview-card">
                <div className="preview-card__header">
                    <div>
                        <h2 className="preview-card__title">Dataset Overview</h2>
                        <p className="preview-card__subtitle">File: {file?.name || 'dataset.csv'}</p>
                    </div>
                    <div className="preview-card__actions">
                        <button className="btn btn--outline" onClick={onUploadDifferent}>
                            Upload Different File
                        </button>
                        <button className="btn btn--primary" onClick={onStartCleaning}>
                            Start Cleaning
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="5" y1="12" x2="19" y2="12" />
                                <polyline points="12 5 19 12 12 19" />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* stat pills */}
                <div className="stat-grid">
                    <div className="stat-pill stat-pill--blue">
                        <div className="stat-pill__info">
                            <span className="stat-pill__label">Rows</span>
                            <span className="stat-pill__value">{stats.totalRows.toLocaleString()}</span>
                        </div>
                        <div className="stat-pill__icon">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <ellipse cx="12" cy="5" rx="9" ry="3" />
                                <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5" />
                                <path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3" />
                            </svg>
                        </div>
                    </div>
                    <div className="stat-pill stat-pill--green">
                        <div className="stat-pill__info">
                            <span className="stat-pill__label">Columns</span>
                            <span className="stat-pill__value">{stats.totalCols}</span>
                        </div>
                        <div className="stat-pill__icon">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="18" y1="20" x2="18" y2="10" />
                                <line x1="12" y1="20" x2="12" y2="4" />
                                <line x1="6" y1="20" x2="6" y2="14" />
                            </svg>
                        </div>
                    </div>
                    <div className="stat-pill stat-pill--purple">
                        <div className="stat-pill__info">
                            <span className="stat-pill__label">File Size</span>
                            <span className="stat-pill__value">{stats.fileSize} KB</span>
                        </div>
                        <div className="stat-pill__icon">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                            </svg>
                        </div>
                    </div>
                    <div className="stat-pill stat-pill--red">
                        <div className="stat-pill__info">
                            <span className="stat-pill__label">Issues Found</span>
                            <span className="stat-pill__value">{stats.totalIssues}</span>
                        </div>
                        <div className="stat-pill__icon">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                                <line x1="12" y1="9" x2="12" y2="13" />
                                <line x1="12" y1="17" x2="12.01" y2="17" />
                            </svg>
                        </div>
                    </div>
                </div>
            </div>

            <DatasetExplainer data={data} filename={file?.name || 'dataset.csv'} />

            {/* ── Data Quality Issues ── */}
            {stats.totalIssues > 0 && (
                <div className="preview-card">
                    <div className="quality-header">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                            <line x1="12" y1="9" x2="12" y2="13" />
                            <line x1="12" y1="17" x2="12.01" y2="17" />
                        </svg>
                        <h3>Data Quality Issues Detected</h3>
                    </div>

                    <div className="issues-grid">
                        {Object.entries(stats.missingByCol).map(([col, count]) => (
                            <div className="issue-card" key={`missing-${col}`}>
                                <span className="issue-card__type">Missing Values</span>
                                <span className="issue-card__detail">Missing values in column "{col}"</span>
                                <span className="issue-card__badge">{count} instance{count > 1 ? 's' : ''}</span>
                            </div>
                        ))}
                        {stats.duplicates > 0 && (
                            <div className="issue-card" key="duplicates">
                                <span className="issue-card__type">Duplicate Rows</span>
                                <span className="issue-card__detail">Identical rows found in dataset</span>
                                <span className="issue-card__badge">{stats.duplicates} instance{stats.duplicates > 1 ? 's' : ''}</span>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ── Data Preview Table ── */}
            <div className="preview-card">
                <h3 className="preview-card__section-title">Data Preview</h3>
                <div className="table-wrapper">
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th className="data-table__row-num">#</th>
                                {headers.map((h, i) => (
                                    <th key={i}>{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {previewRows.map((row, rIdx) => (
                                <tr key={rIdx}>
                                    <td className="data-table__row-num">{rIdx + 1}</td>
                                    {headers.map((_, cIdx) => (
                                        <td key={cIdx} className={
                                            row[cIdx] === undefined || row[cIdx] === null || row[cIdx].toString().trim() === '' || row[cIdx].toString().trim().toLowerCase() === 'null' || row[cIdx].toString().trim().toLowerCase() === 'nan'
                                                ? 'data-table__cell--empty'
                                                : ''
                                        }>
                                            {row[cIdx] !== undefined && row[cIdx] !== null && row[cIdx].toString().trim() !== '' && row[cIdx].toString().trim().toLowerCase() !== 'null' && row[cIdx].toString().trim().toLowerCase() !== 'nan'
                                                ? row[cIdx]
                                                : <span className="data-table__null">null</span>}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <p className="preview-card__footer-note">Showing first {Math.min(20, rows.length)} of {rows.length.toLocaleString()} rows</p>
            </div>
        </div>
    );
}
