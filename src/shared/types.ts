/**
 * Shared types between the Hono server and the React client.
 * The client talks HTTP to /api/hive/*, so these are the request/response
 * shapes — not postMessage envelopes.
 */

export interface Prompt {
  /** YYYY-MM-DD (UTC) the prompt runs — also the Redis key suffix. */
  date: string;
  /** Short text shown to players, e.g. "Name a yellow thing". */
  text: string;
  /** Optional tag used for post flair and content balancing. */
  category?: "pop-culture" | "food" | "objects" | "feelings" | "memory" | "wild";
}

export interface Answer {
  /** Original, trimmed string as the player typed it. */
  raw: string;
  /** Normalized key the scoring engine uses to group variants. */
  key: string;
}

export interface SubmitPayload {
  promptDate: string;
  answers: Answer[];
  elapsedMs: number;
}

export interface RankedAnswer {
  key: string;
  display: string;
  count: number;
  share: number;
}

export interface Results {
  promptDate: string;
  totalPlayers: number;
  top: RankedAnswer[];
  me?: {
    score: number;
    rank: number;
    streakDays: number;
    matches: Array<{ key: string; count: number; display: string }>;
    missed: string[];
  };
}

/** GET /api/hive/state */
export interface StateResponse {
  prompt: Prompt;
  alreadyPlayed: boolean;
  results?: Results;
  streakDays: number;
  username: string | null;
}

export interface ErrorResponse {
  error: string;
}
