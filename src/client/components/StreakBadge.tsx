import React from "react";

export function StreakBadge({ days }: { days: number }) {
  if (days <= 0) return null;
  const flame = days >= 7 ? "🔥🔥" : "🔥";
  return (
    <div className="streak" title={`${days}-day streak`}>
      <span className="streak-flame">{flame}</span>
      <span className="streak-num">{days}</span>
    </div>
  );
}
