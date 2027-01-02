import type { SessionStep } from "#driving/steps/types/SessionStep.ts";

/**
 * A step whose page is then measured, by a call in it, as text.
 */
export interface SoughtStep extends SessionStep {
  measure: string;
}
