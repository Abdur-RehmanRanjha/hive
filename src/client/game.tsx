import React, { useCallback, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

import { HiveLogo } from "./components/HiveLogo";
import { PromptCard } from "./components/PromptCard";
import { AnswerInput } from "./components/AnswerInput";
import { ResultsCard } from "./components/ResultsCard";
import { StreakBadge } from "./components/StreakBadge";

import { toAnswers } from "../shared/scoring";
import { getState, submitAnswers } from "./bridge";
import type { Prompt, Results } from "../shared/types";

import "./game.css";

type Phase = "loading" | "prompt" | "playing" | "submitting" | "results" | "error";

function App() {
  const [phase, setPhase] = useState<Phase>("loading");
  const [prompt, setPrompt] = useState<Prompt | null>(null);
  const [streakDays, setStreakDays] = useState(0);
  const [results, setResults] = useState<Results | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    getState()
      .then((s) => {
        if (!alive) return;
        setPrompt(s.prompt);
        setStreakDays(s.streakDays);
        if (s.alreadyPlayed && s.results) {
          setResults(s.results);
          setPhase("results");
        } else {
          setPhase("prompt");
        }
      })
      .catch((e) => {
        if (!alive) return;
        setError(e instanceof Error ? e.message : "Unknown error");
        setPhase("error");
      });
    return () => {
      alive = false;
    };
  }, []);

  const handleFinish = useCallback(
    async (raws: string[]) => {
      if (!prompt) return;
      setPhase("submitting");
      try {
        const answers = toAnswers(raws);
        const r = await submitAnswers({ promptDate: prompt.date, answers, elapsedMs: 30_000 });
        setResults(r);
        setPhase("results");
      } catch (e) {
        setError(e instanceof Error ? e.message : "Unknown error");
        setPhase("error");
      }
    },
    [prompt]
  );

  function handleShare() {
    if (!results || !prompt) return;
    const score = results.me?.score ?? 0;
    const streak = results.me?.streakDays ?? 0;
    const text = `🐝 Hive · ${prompt.date}\n"${prompt.text}"\nScore: ${score}${streak > 0 ? ` · 🔥${streak}-day streak` : ""}`;
    if (navigator.clipboard) navigator.clipboard.writeText(text).catch(() => {});
    alert("Copied! Paste it in the comments.");
  }

  function retry() {
    setError(null);
    setPhase("loading");
    getState()
      .then((s) => {
        setPrompt(s.prompt);
        setStreakDays(s.streakDays);
        if (s.alreadyPlayed && s.results) {
          setResults(s.results);
          setPhase("results");
        } else {
          setPhase("prompt");
        }
      })
      .catch((e) => {
        setError(e instanceof Error ? e.message : "Unknown error");
        setPhase("error");
      });
  }

  return (
    <div className="hive-app">
      <header className="hive-header">
        <div className="brand">
          <HiveLogo size={36} />
          <span className="brand-name">Hive</span>
        </div>
        <StreakBadge days={streakDays} />
      </header>

      <main className="hive-main">
        {phase === "loading" && <div className="loader">Loading today's hive…</div>}
        {phase === "prompt" && prompt && <PromptCard prompt={prompt} onStart={() => setPhase("playing")} />}
        {phase === "playing" && <AnswerInput onFinish={handleFinish} />}
        {phase === "submitting" && <div className="loader">Tallying the hive…</div>}
        {phase === "results" && results && <ResultsCard results={results} onShare={handleShare} />}
        {phase === "error" && (
          <div className="card error-card">
            <h2>Something went wrong</h2>
            <p>{error}</p>
            <button className="primary-btn" onClick={retry}>Try again</button>
          </div>
        )}
      </main>

      <footer className="hive-footer">One prompt a day · match the hive</footer>
    </div>
  );
}

const root = document.getElementById("root");
if (root) createRoot(root).render(<App />);
