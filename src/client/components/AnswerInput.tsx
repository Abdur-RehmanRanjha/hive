import React, { useEffect, useRef, useState } from "react";
import { Timer } from "./Timer";

export function AnswerInput({
  onFinish,
  seconds = 30
}: {
  onFinish: (answers: string[]) => void;
  seconds?: number;
}) {
  const [text, setText] = useState("");
  const [answers, setAnswers] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  function commit() {
    const v = text.trim();
    if (!v) return;
    if (answers.length >= 20) return;
    if (answers.includes(v)) {
      setText("");
      return;
    }
    setAnswers((a) => [...a, v]);
    setText("");
  }

  function keyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commit();
    }
  }

  function remove(i: number) {
    setAnswers((a) => a.filter((_, j) => j !== i));
  }

  function handleDone() {
    // commit whatever's in the input field, then hand everything up
    const final = text.trim() && !answers.includes(text.trim()) ? [...answers, text.trim()] : answers;
    onFinish(final);
  }

  return (
    <div className="card answer-card">
      <Timer seconds={seconds} onDone={handleDone} />

      <div className="answer-chips">
        {answers.map((a, i) => (
          <button key={i} className="chip" onClick={() => remove(i)} aria-label={`Remove ${a}`}>
            {a} <span className="chip-x">×</span>
          </button>
        ))}
        {answers.length === 0 && <div className="chip-placeholder">Your answers will appear here</div>}
      </div>

      <input
        ref={inputRef}
        className="answer-input"
        type="text"
        placeholder="Type an answer, hit Enter"
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={keyDown}
        maxLength={40}
        autoComplete="off"
        autoCorrect="off"
        autoCapitalize="none"
      />

      <div className="answer-meta">
        <span>{answers.length} / 20</span>
        <button className="ghost-btn" onClick={handleDone}>I'm done →</button>
      </div>
    </div>
  );
}
