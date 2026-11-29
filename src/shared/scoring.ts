/**
 * Pure scoring functions — no framework imports, safe to run on either
 * the Hono server or the React client.
 */

import type { Answer, RankedAnswer, Results } from "./types";

// ──────────────────────────────────────────────────────────────────────────────
// 1) Normalization
// ──────────────────────────────────────────────────────────────────────────────

export function normalize(input: string): string {
  let s = input.toLowerCase().trim();
  s = s.replace(/[^\p{L}\p{N}\s-]/gu, " ");
  s = s.replace(/\s+/g, " ").trim();
  s = s.replace(/^(the|a|an|some|my|your)\s+/i, "");
  s = s.replace(/^(like|maybe|probably|i think|idk)\s+/i, "");
  s = s.replace(/ies$/i, "y");
  s = s.replace(/sses$/i, "ss");
  s = s.replace(/ses$/i, "s");
  s = s.replace(/([^s])s$/i, "$1");
  return s;
}

export function toAnswers(raws: string[]): Answer[] {
  const seen = new Set<string>();
  const out: Answer[] = [];
  for (const raw of raws) {
    const trimmed = raw.trim();
    if (!trimmed) continue;
    const key = normalize(trimmed);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    out.push({ raw: trimmed, key });
  }
  return out;
}

// ──────────────────────────────────────────────────────────────────────────────
// 2) Aggregation
// ──────────────────────────────────────────────────────────────────────────────

export function rank(perPlayerAnswers: Answer[][], totalPlayers: number): RankedAnswer[] {
  const counts = new Map<string, { count: number; display: Map<string, number> }>();
  for (const list of perPlayerAnswers) {
    for (const a of list) {
      let bucket = counts.get(a.key);
      if (!bucket) {
        bucket = { count: 0, display: new Map() };
        counts.set(a.key, bucket);
      }
      bucket.count++;
      bucket.display.set(a.raw, (bucket.display.get(a.raw) ?? 0) + 1);
    }
  }
  const ranked: RankedAnswer[] = [];
  for (const [key, bucket] of counts) {
    ranked.push({
      key,
      display: pickDisplay(bucket.display),
      count: bucket.count,
      share: totalPlayers > 0 ? bucket.count / totalPlayers : 0
    });
  }
  ranked.sort((a, b) => b.count - a.count || a.key.localeCompare(b.key));
  return ranked;
}

function pickDisplay(variants: Map<string, number>): string {
  let best: string | null = null;
  let bestCount = -1;
  for (const [v, c] of variants) {
    if (c > bestCount || (c === bestCount && best !== null && v.length < best.length)) {
      best = v;
      bestCount = c;
    }
  }
  return best ?? "";
}

// ──────────────────────────────────────────────────────────────────────────────
// 3) Per-player score
// ──────────────────────────────────────────────────────────────────────────────

export function scorePlayer(
  myAnswers: Answer[],
  ranked: RankedAnswer[]
): { score: number; matches: Array<{ key: string; count: number; display: string }>; missed: string[] } {
  const byKey = new Map(ranked.map((r) => [r.key, r] as const));
  let score = 0;
  const matches: Array<{ key: string; count: number; display: string }> = [];
  for (const a of myAnswers) {
    const r = byKey.get(a.key);
    if (!r) continue;
    const points = Math.max(0, r.count - 1);
    score += points;
    matches.push({ key: a.key, count: r.count, display: r.display });
  }
  const top10Keys = new Set(ranked.slice(0, 10).map((r) => r.key));
  const myKeys = new Set(myAnswers.map((a) => a.key));
  let coverage = 0;
  for (const k of top10Keys) if (myKeys.has(k)) coverage++;
  score += Math.min(20, coverage * 2);
  const missed = ranked.slice(0, 10).filter((r) => !myKeys.has(r.key)).map((r) => r.display);
  matches.sort((a, b) => b.count - a.count);
  return { score, matches, missed };
}

// ──────────────────────────────────────────────────────────────────────────────
// 4) buildResults
// ──────────────────────────────────────────────────────────────────────────────

export function buildResults(args: {
  promptDate: string;
  perPlayerAnswers: Answer[][];
  totalPlayers: number;
  myAnswers?: Answer[];
  myRank?: number;
  streakDays?: number;
}): Results {
  const top = rank(args.perPlayerAnswers, args.totalPlayers).slice(0, 50);
  const base: Results = { promptDate: args.promptDate, totalPlayers: args.totalPlayers, top };
  if (args.myAnswers) {
    const { score, matches, missed } = scorePlayer(args.myAnswers, top);
    base.me = { score, rank: args.myRank ?? 0, streakDays: args.streakDays ?? 0, matches, missed };
  }
  return base;
}
