import React from "react";
import type { Prompt } from "../../shared/types";

export function PromptCard({ prompt, onStart }: { prompt: Prompt; onStart: () => void }) {
  return (
    <div className="card prompt-card">
      <div className="prompt-label">Today's prompt</div>
      <h1 className="prompt-text">{prompt.text}</h1>
      <div className="prompt-sub">
        You have <strong>30 seconds</strong>. List as many as you can.
      </div>
      <button className="primary-btn" onClick={onStart}>
        I'm ready — start
      </button>
      <div className="prompt-rules">
        <div>🧠 You score points when <em>other players</em> wrote the same answer.</div>
        <div>🏆 Match the top 10 for a coverage bonus.</div>
        <div>🔥 Play every day for a streak.</div>
      </div>
    </div>
  );
}
