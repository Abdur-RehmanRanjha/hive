import React, { useEffect, useRef, useState } from "react";

export function Timer({ seconds, onDone }: { seconds: number; onDone: () => void }) {
  const [remaining, setRemaining] = useState(seconds);
  const doneRef = useRef(false);

  useEffect(() => {
    const start = Date.now();
    const id = setInterval(() => {
      const elapsed = Math.floor((Date.now() - start) / 1000);
      const r = Math.max(0, seconds - elapsed);
      setRemaining(r);
      if (r <= 0 && !doneRef.current) {
        doneRef.current = true;
        clearInterval(id);
        onDone();
      }
    }, 100);
    return () => clearInterval(id);
  }, [seconds, onDone]);

  const pct = (remaining / seconds) * 100;
  const danger = remaining <= 5;

  return (
    <div className="timer">
      <div className="timer-bar">
        <div
          className={"timer-fill" + (danger ? " danger" : "")}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className={"timer-num" + (danger ? " danger" : "")}>{remaining}</div>
    </div>
  );
}
