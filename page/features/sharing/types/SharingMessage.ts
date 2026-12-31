import type { PageNews } from "#page/features/sharing/types/PageNews.ts";
import type { PageState } from "#page/features/sharing/types/PageState.ts";

/**
 * What all other pages hear. One that arrives tells which page its tab showed
 * before, and each tells it its state.
 */
export type SharingMessage =
  | PageNews
  | { type: "arrive"; was: string | null }
  | { type: "state"; state: PageState }
  | { type: "leave" }
  | { type: "silent"; page: string }
  | { type: "ask"; page: string; ask: string }
  | { type: "ping"; page: string }
  | { type: "done"; ask: string; isSaved: boolean };
