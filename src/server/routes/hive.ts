/**
 * Hono router for the Hive game — mounted at /api/hive.
 *
 * Endpoints:
 *   GET  /api/hive/state     → current prompt + whether user played + results
 *   POST /api/hive/submit    → submit answers, return results
 */

import { Hono } from "hono";
import { context, redis, reddit } from "@devvit/web/server";

import { buildResults, toAnswers } from "../../shared/scoring";
import { promptForDate, todayUTC } from "../../shared/prompts";
import type {
  Answer,
  ErrorResponse,
  Results,
  StateResponse,
  SubmitPayload
} from "../../shared/types";

export const hive = new Hono();

// ──────────────────────────────────────────────────────────────────────────────
// Redis keys
// ──────────────────────────────────────────────────────────────────────────────

const K = {
  players: (date: string) => `hive:day:${date}:players`,
  answers: (date: string, uid: string) => `hive:day:${date}:answers:${uid}`,
  streak: (uid: string) => `hive:user:${uid}:streak`,
  last: (uid: string) => `hive:user:${uid}:last`
};

// ──────────────────────────────────────────────────────────────────────────────
// GET /api/hive/state
// ──────────────────────────────────────────────────────────────────────────────

hive.get("/state", async (c) => {
  try {
    const date = todayUTC();
    const prompt = promptForDate(date);
    const username = await reddit.getCurrentUsername();

    if (!username) {
      return c.json<StateResponse>({
        prompt,
        alreadyPlayed: false,
        streakDays: 0,
        username: null
      });
    }

    const played = await isMember(K.players(date), username);
    const streakDays = Number((await redis.get(K.streak(username))) ?? "0");

    if (!played) {
      return c.json<StateResponse>({ prompt, alreadyPlayed: false, streakDays, username });
    }

    const results = await buildFullResults(date, username);
    return c.json<StateResponse>({ prompt, alreadyPlayed: true, results, streakDays, username });
  } catch (err) {
    console.error("hive/state error:", err);
    return c.json<ErrorResponse>({ error: err instanceof Error ? err.message : "Unknown error" }, 500);
  }
});

// ──────────────────────────────────────────────────────────────────────────────
// POST /api/hive/submit
// ──────────────────────────────────────────────────────────────────────────────

hive.post("/submit", async (c) => {
  try {
    const username = await reddit.getCurrentUsername();
    if (!username) {
      return c.json<ErrorResponse>({ error: "Not signed in" }, 401);
    }

    const payload = (await c.req.json()) as SubmitPayload;
    if (!payload?.promptDate || !Array.isArray(payload.answers)) {
      return c.json<ErrorResponse>({ error: "Invalid payload" }, 400);
    }

    const already = await isMember(K.players(payload.promptDate), username);
    if (already) {
      const existing = await buildFullResults(payload.promptDate, username);
      return c.json<Results>(existing);
    }

    const cleaned = toAnswers(payload.answers.map((a) => a.raw)).slice(0, 20);
    await redis.set(K.answers(payload.promptDate, username), JSON.stringify(cleaned));
    await redis.zAdd(K.players(payload.promptDate), { member: username, score: Date.now() });

    const today = todayUTC();
    if (payload.promptDate === today) {
      await bumpStreak(username, today);
    }

    const results = await buildFullResults(payload.promptDate, username);
    return c.json<Results>(results);
  } catch (err) {
    console.error("hive/submit error:", err);
    return c.json<ErrorResponse>({ error: err instanceof Error ? err.message : "Unknown error" }, 500);
  }
});

// ──────────────────────────────────────────────────────────────────────────────
// Helpers
// ──────────────────────────────────────────────────────────────────────────────

async function isMember(setKey: string, member: string): Promise<boolean> {
  // Devvit's redis offers sorted-set membership via zScore (null = absent).
  // If your Devvit version offers zIsMember or sIsMember, you can swap.
  try {
    const score = await redis.zScore(setKey, member);
    return score !== null && score !== undefined;
  } catch {
    return false;
  }
}

async function allMembers(setKey: string): Promise<string[]> {
  try {
    // zRange with a wide score range returns every member.
    const rows = await redis.zRange(setKey, 0, -1);
    return rows.map((r) => r.member);
  } catch {
    return [];
  }
}

async function buildFullResults(date: string, username: string): Promise<Results> {
  const uids = await allMembers(K.players(date));
  const perPlayer: Answer[][] = [];

  for (const uid of uids) {
    const raw = await redis.get(K.answers(date, uid));
    if (!raw) continue;
    try {
      perPlayer.push(JSON.parse(raw) as Answer[]);
    } catch {
      // skip malformed entries
    }
  }

  const myRaw = await redis.get(K.answers(date, username));
  const myAnswers = myRaw ? (JSON.parse(myRaw) as Answer[]) : undefined;
  const streakDays = Number((await redis.get(K.streak(username))) ?? "0");

  return buildResults({
    promptDate: date,
    perPlayerAnswers: perPlayer,
    totalPlayers: uids.length,
    myAnswers,
    streakDays
  });
}

async function bumpStreak(username: string, today: string): Promise<void> {
  const last = await redis.get(K.last(username));
  const prev = Number((await redis.get(K.streak(username))) ?? "0");

  let next: number;
  if (!last) next = 1;
  else if (last === today) next = Math.max(prev, 1);
  else if (isYesterday(last, today)) next = prev + 1;
  else next = 1;

  await redis.set(K.streak(username), String(next));
  await redis.set(K.last(username), today);
}

function isYesterday(prev: string, today: string): boolean {
  const p = new Date(prev + "T00:00:00Z").getTime();
  const t = new Date(today + "T00:00:00Z").getTime();
  return t - p === 86_400_000;
}
