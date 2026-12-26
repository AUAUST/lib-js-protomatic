import type { CommentTexts } from "../../client/index.ts";

export function isBlank({
  confident,
  unsure,
  remember,
}: CommentTexts): boolean {
  return `${confident}${unsure}${remember}`.trim() === "";
}
