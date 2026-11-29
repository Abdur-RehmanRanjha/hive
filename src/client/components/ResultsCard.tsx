import React from "react";
import type { Results } from "../../shared/types";

export function ResultsCard({ results, onShare }: { results: Results; onShare: () => void }) {
  const me = results.me;
  const total = results.totalPlayers;

  return (
    <div className="card results-card">
      <div className="results-header">
        <div className="score-big">
          <div className="score-num">{me?.score ?? 0}</div>
          <div className="score-label">your score</div>
        </div>
        <div className="score-meta">
          <div><strong>{total}</strong> players so far</div>
          {me && me.streakDays > 0 && (
            <div>🔥 {me.streakDays}-day streak</div>
          )}
        </div>
      </div>

      {me && me.matches.length > 0 && (
        <div className="section">
          <h3>Your matches</h3>
          <ul className="match-list">
            {me.matches.map((m, i) => (
              <li key={i} className="match-row">
                <span className="match-name">{m.display}</span>
                <span className="match-count">+{Math.max(0, m.count - 1)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="section">
        <h3>The hive said…</h3>
        <ol className="top-list">
          {results.top.slice(0, 10).map((r, i) => {
            const minePicked = me?.matches.some((m) => m.key === r.key);
            return (
              <li key={i} className={"top-row" + (minePicked ? " mine" : "")}>
                <span className="top-rank">{i + 1}</span>
                <span className="top-name">{r.display}</span>
                <span className="top-share">{Math.round(r.share * 100)}%</span>
              </li>
            );
          })}
        </ol>
      </div>

      {me && me.missed.length > 0 && (
        <div className="section subtle">
          You missed: {me.missed.slice(0, 5).join(", ")}
          {me.missed.length > 5 && ` + ${me.missed.length - 5} more`}
        </div>
      )}

      <div className="results-actions">
        <button className="primary-btn" onClick={onShare}>
          Share my result
        </button>
        <div className="come-back">Come back tomorrow for a new prompt 🐝</div>
      </div>
    </div>
  );
}
