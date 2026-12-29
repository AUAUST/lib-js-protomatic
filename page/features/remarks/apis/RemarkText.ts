import type { Remark } from "#notes";
import type { Attachment } from "#page/authoring/attachments";

/**
 * The field a remark is written in.
 */
export interface RemarkText extends Attachment<Remark> {
  /**
   * Offers the other remarks to read again.
   */
  offer(others: readonly Remark[]): void;
}
