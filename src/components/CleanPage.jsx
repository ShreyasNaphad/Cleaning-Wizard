import React, { useState, useMemo } from 'react';

const CLEANING_OPS = [
    {
        id: 'remove_duplicates',
        title: 'Remove Duplicates',
        desc: 'Remove identical rows from the dataset',
        icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="3" width="18" height="18" rx="2" ry="2" /><line x1="9" y1="9" x2="15" y2="15" /><line x1="15" y1="9" x2="9" y2="15" />
            </svg>
        ),
    },
    {
        id: 'drop_missing',
        title: 'Drop Missing Values',
        desc: 'Remove rows with missing values',
        icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
            </svg>
        ),
    },
    {
        id: 'fill_missing',
        title: 'Fill Missing Values',
        desc: 'Replace missing values with mean/mode',
        icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
        ),
    },
    {
        id: 'normalize',
        title: 'Normalize Data',
        desc: 'Apply min-max normalization to numeric columns',
        icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" />
            </svg>
        ),
    },
    {
        id: 'remove_outliers',
        title: 'Remove Outliers',
        desc: 'Remove statistical outliers using IQR method',
        icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" /><line x1="15" y1="9" x2="9" y2="15" /><line x1="9" y1="9" x2="15" y2="15" />
            </svg>
        ),
    },
    {
        id: 'encode_categories',
        title: 'Encode Categories',
        desc: 'Convert categorical variables to numeric',
        icon: (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polyline points="16 18 22 12 16 6" /><polyline points="8 6 2 12 8 18" />
            </svg>
        ),
    },
];

export default function CleanPage({ data, onBackToPreview, onApplyCleaning }) {
    const [selected, setSelected] = useState(new Set());

    /* Auto-detect what recommendations to show */
    const recommendations = useMemo(() => {
        const headers = data[0];
        const rows = data.slice(1);
        const tags = [];

        // Check for duplicates
        const seen = new Set();
        let hasDuplicates = false;
        for (const row of rows) {
            const key = JSON.stringify(row);
            if (seen.has(key)) { hasDuplicates = true; break; }
            seen.add(key);
        }
        if (hasDuplicates) tags.push('Duplicates detected');

        // Check for missing values
        let hasMissing = false;
        for (let c = 0; c < headers.length; c++) {
            for (const row of rows) {
                const v = row[c];
                if (v === undefined || v === null || v.toString().trim() === '' || v.toString().trim().toLowerCase() === 'null' || v.toString().trim().toLowerCase() === 'nan') {
                    hasMissing = true;
                    break;
                }
            }
            if (hasMissing) break;
        }
        if (hasMissing) tags.push('Missing values found');

        // Auto-select recommended operations
        const autoSelected = new Set();
        if (hasDuplicates) autoSelected.add('remove_duplicates');
        if (hasMissing) autoSelected.add('fill_missing');

        return { tags, autoSelected };
    }, [data]);

    // Initialize selected on first render from recommendations
    useState(() => {
        setSelected(recommendations.autoSelected);
    });

    function toggleOp(id) {
        setSelected((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    }

    function handleApply() {
        onApplyCleaning([...selected]);
    }

    return (
        <div className="clean-page">
            {/* Header */}
            <div className="clean-page__header">
                <div>
                    <h2 className="clean-page__title">Data Cleaning Options</h2>
                    <p className="clean-page__subtitle">Select the cleaning operations you want to apply</p>
                </div>
                <div className="preview-card__actions">
                    <button className="btn btn--outline" onClick={onBackToPreview}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
                        </svg>
                        Back to Preview
                    </button>
                    <button className="btn btn--primary" onClick={handleApply} disabled={selected.size === 0}>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                            <polygon points="5 3 19 12 5 21 5 3" />
                        </svg>
                        Apply Cleaning ({selected.size})
                    </button>
                </div>
            </div>

            {/* AI Recommendations */}
            {recommendations.tags.length > 0 && (
                <div className="ai-rec">
                    <div className="ai-rec__header">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--primary)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                        </svg>
                        <span className="ai-rec__title">AI Recommendations</span>
                    </div>
                    <p className="ai-rec__text">
                        Based on your dataset analysis, we recommend starting with duplicate removal and missing value handling.
                    </p>
                    <div className="ai-rec__tags">
                        {recommendations.tags.map((tag) => (
                            <span
                                key={tag}
                                className={`ai-rec__tag ${tag.includes('Duplicates') ? 'ai-rec__tag--blue' : 'ai-rec__tag--red'}`}
                            >
                                {tag}
                            </span>
                        ))}
                    </div>
                </div>
            )}

            {/* Cleaning Operation Cards */}
            <div className="ops-grid">
                {CLEANING_OPS.map((op) => {
                    const isSelected = selected.has(op.id);
                    const isRecommended = recommendations.autoSelected.has(op.id);
                    return (
                        <div
                            key={op.id}
                            className={`op-card${isSelected ? ' op-card--selected' : ''}`}
                            onClick={() => toggleOp(op.id)}
                        >
                            {isRecommended && <span className="op-card__dot" />}
                            <div className="op-card__checkbox">
                                {isSelected && (
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="20 6 9 17 4 12" />
                                    </svg>
                                )}
                            </div>
                            <div className="op-card__content">
                                <span className="op-card__title">{op.title}</span>
                                <span className="op-card__desc">{op.desc}</span>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
