import type { BarOutcome } from "#page/features/bar";
import type { Asked } from "#page/features/sharing/types/Asked.ts";
import type { PageOffer } from "#page/features/sharing/types/PageOffer.ts";

/**
 * What all hear: a page says it is `present`, a bar answers that it is `open`,
 * and each page answers its `offer`.
 */
export type SharingMessage =
  | { type: "answer"; ask: string; outcome: BarOutcome | null }
  | { type: "ask"; ask: string; page: string; asked: Asked }
  | { type: "forget"; page: string }
  | { type: "leave"; page: string }
  | { type: "offer"; page: string; offer: PageOffer }
  | { type: "close" | "open" | "present" };
