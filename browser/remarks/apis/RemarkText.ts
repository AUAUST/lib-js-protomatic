import type { Attachment } from "../../attachments/index.ts";
import type { Remark } from "../../../contract/notes/index.ts";

export interface RemarkText extends Attachment<Remark> {
  /**
   * Offers the other remarks to read again.
   */
  offer: (others: readonly Remark[]) => void;
}
