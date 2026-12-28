/**
 * A judgement left in a few presses, each part more precise than the one before,
 * `null` where its author stopped.
 */
export interface Reaction {
  verdict: "good" | "bad";
  subject: string | null;
  point: string | null;
}
