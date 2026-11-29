import type { Prompt } from "./types";
import seed from "../../data/prompts.json";

const SEED: Prompt[] = seed as Prompt[];

export function promptForDate(date: string): Prompt {
  const first = new Date(SEED[0]?.date ?? "2026-12-01").getTime();
  const today = new Date(date + "T00:00:00Z").getTime();
  const days = Math.max(0, Math.round((today - first) / 86_400_000));
  const idx = days % SEED.length;
  return { ...SEED[idx], date };
}

export function todayUTC(): string {
  const d = new Date();
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}
