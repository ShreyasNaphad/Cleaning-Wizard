import React, { useState, useEffect, useRef } from 'react';

const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY;

export default function DatasetExplainer({ data, filename }) {
  const [status, setStatus] = useState('loading'); // loading, loaded, failed
  const [explanation, setExplanation] = useState(null);
  
  // Guard ref so we only hit Groq once per unique dataset
  const calledRef = useRef(false);

  useEffect(() => {
    if (!data || data.length < 2) {
      setStatus('failed');
      return;
    }

    if (calledRef.current) return;
    calledRef.current = true;

    async function fetchExplanation() {
      if (!GROQ_API_KEY || GROQ_API_KEY.trim() === '') {
        console.warn('GROQ API key missing. Skipping column explainer.');
        setStatus('failed');
        return;
      }

      const headers = data[0];
      const rows = data.slice(1);
      
      const columns = headers;
      const sampleRows = rows.slice(0, 5).map(row => {
          const obj = {};
          headers.forEach((h, i) => obj[h] = row[i]);
          return obj;
      });

      const userMessage = `You are a data analyst. A user has uploaded a CSV file.
Look at the column names and sample rows and explain:
1. What this dataset is about in 1 short sentence
2. What each column means in plain English — especially
   any that are ambiguous or domain-specific
3. What this data could be used for (ML task, analysis etc.)

Be conversational and concise. No jargon.

Filename: ${filename}
Columns: ${columns.join(", ")}
Sample rows: ${JSON.stringify(sampleRows)}

Return ONLY raw JSON, no markdown, no backticks:
{
  "summary": "<1 sentence describing what this dataset is>",
  "columns": {
    "<column_name>": "<plain English explanation, max 10 words>"
  },
  "use_cases": [
    "<use case 1>",
    "<use case 2>"
  ]
}`;

      try {
        const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${GROQ_API_KEY}`
          },
          body: JSON.stringify({
            model: "llama-3.1-8b-instant",
            max_tokens: 600,
            temperature: 0.2,
            messages: [
              {
                role: "system",
                content: "Return only valid raw JSON. No markdown, no backticks, no preamble."
              },
              { role: "user", content: userMessage }
            ]
          })
        });

        if (!response.ok) {
            throw new Error(`API error: ${response.status}`);
        }

        const resData = await response.json();
        const text = resData.choices?.[0]?.message?.content ?? "";
        const clean = text.replace(/```json|```/g, "").trim();
        const parsed = JSON.parse(clean);

        setExplanation(parsed);
        setStatus('loaded');
      } catch (err) {
        console.error("Column analysis failed:", err);
        setStatus('failed');
      }
    }

    fetchExplanation();
  }, [data, filename]);

  return (
    <div className="dataset-explainer-card">
      <h3 className="dataset-explainer__title">What's in this dataset?</h3>

      {status === 'loading' && (
        <div className="dataset-explainer__loading">
          <div className="skeleton-bar explainer-skeleton-summary"></div>
          <div className="explainer-skeleton-grid">
            {Array.from({ length: Math.min(6, data[0]?.length || 4) }).map((_, i) => (
              <div key={i} className="explainer-skeleton-pill"></div>
            ))}
          </div>
        </div>
      )}

      {status === 'failed' && (
        <div className="dataset-explainer__failed">
          Column analysis unavailable — check your API key.
        </div>
      )}

      {status === 'loaded' && explanation && (
        <div className="dataset-explainer__loaded">
          <div className="explainer-summary">{explanation.summary}</div>
          
          <div className="explainer-columns">
            {Object.entries(explanation.columns || {}).map(([colName, colDesc]) => (
              <div key={colName} className="explainer-column">
                <span className="explainer-col-name">{colName}</span>
                <span className="explainer-col-desc">{colDesc}</span>
              </div>
            ))}
          </div>

          {(explanation.use_cases || []).length > 0 && (
            <div className="explainer-use-cases">
              <span className="explainer-use-cases-label">Good for</span>
              <div className="explainer-use-cases-list">
                {explanation.use_cases.map((uc, i) => (
                  <span key={i} className="explainer-use-case-pill">{uc}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
