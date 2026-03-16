import React from 'react';

export default function Header() {
    return (
        <header className="header">
            <div className="header__brand">
                <div className="header__logo-icon">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <ellipse cx="12" cy="5" rx="9" ry="3" />
                        <path d="M3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5" />
                        <path d="M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3" />
                    </svg>
                </div>
                <div className="header__logo-text">
                    <h1>DataClean AI</h1>
                    <span>Automated Dataset Cleaning</span>
                </div>
            </div>
            <div className="header__features">
                <div className="header__feature">
                    <span className="header__feature-dot"></span>
                    AI-Powered
                </div>
                <div className="header__feature">Fast &amp; Reliable</div>
                <div className="header__feature">Multiple Formats</div>
            </div>
        </header>
    );
}
