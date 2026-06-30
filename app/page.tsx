"use client";

import { useState } from "react";
import styles from "./page.module.css";

type ResearchResult = {
  decision: "INVEST" | "PASS";
  reasoning: string;
  analysis: string;
  queries: string[];
};

export default function Home() {
  const [company, setCompany] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ResearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleResearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!company.trim()) return;

    setIsLoading(true);
    setResult(null);
    setError(null);

    try {
      const response = await fetch("/api/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ companyName: company }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to research company");
      }

      setResult(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className={styles.main}>
      <div className={styles.header}>
        <h1 className={styles.title}>AI Investment Research</h1>
        <p className={styles.subtitle}>
          Enter a company name and let our AI agent analyze financials, news, and sentiment to make an investment decision.
        </p>
      </div>

      <form onSubmit={handleResearch} className={styles.searchForm}>
        <input
          type="text"
          value={company}
          onChange={(e) => setCompany(e.target.value)}
          placeholder="e.g. Apple, Tesla, Stripe"
          className={styles.input}
          disabled={isLoading}
          required
        />
        <button type="submit" disabled={isLoading} className={styles.button}>
          {isLoading ? "Researching..." : "Analyze"}
        </button>
      </form>

      {error && (
        <div style={{ color: "var(--danger-color)", marginBottom: "2rem", background: "rgba(239, 68, 68, 0.1)", padding: "1rem", borderRadius: "12px", border: "1px solid rgba(239, 68, 68, 0.2)" }}>
          <strong>Error:</strong> {error}
        </div>
      )}

      {isLoading && (
        <div className={styles.loading}>
          <div className={styles.spinner}></div>
          <p style={{ color: "var(--text-muted)", fontSize: "0.95rem" }}>
            The AI is running the LangGraph workflow.<br />
            Gathering data, analyzing financials, and making a decision...
          </p>
        </div>
      )}

      {result && (
        <div className={styles.resultContainer}>
          <div className={styles.decisionHeader}>
            <span className={styles.decisionTitle}>Final Decision</span>
            <span className={`${styles.badge} ${result.decision === "INVEST" ? styles.badgeInvest : styles.badgePass}`}>
              {result.decision}
            </span>
          </div>

          <div className={styles.section}>
            <h3>Reasoning</h3>
            <div className="markdown-body">
              <p>{result.reasoning}</p>
            </div>
          </div>

          <div className={styles.section}>
            <h3>Agent Analysis</h3>
            <div className="markdown-body" style={{ whiteSpace: "pre-wrap" }}>
              {result.analysis}
            </div>
          </div>

          <div className={styles.section}>
            <h3>Search Queries Executed</h3>
            <ul className={styles.queryList}>
              {result.queries?.map((query, i) => (
                <li key={i}>{query}</li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </main>
  );
}
