/**
 * Fetch wrapper for the Hive server endpoints.
 * All paths are relative so they work inside the Devvit iframe.
 */

import type { Results, StateResponse, SubmitPayload } from "../shared/types";

export async function getState(): Promise<StateResponse> {
  const r = await fetch("/api/hive/state");
  if (!r.ok) throw new Error(`state failed: ${r.status}`);
  return r.json();
}

export async function submitAnswers(payload: SubmitPayload): Promise<Results> {
  const r = await fetch("/api/hive/submit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  if (!r.ok) {
    const body = await r.text();
    throw new Error(`submit failed (${r.status}): ${body}`);
  }
  return r.json();
}
