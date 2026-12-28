import type { CommentTexts } from "../client/index.ts";

/**
 * What each text is called, its key naming its field.
 */
export const textLabels: Readonly<Record<keyof CommentTexts, string>> = {
  confident: "Confident",
  unsure: "Unsure",
  remember: "Later",
};
