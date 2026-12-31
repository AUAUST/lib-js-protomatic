import type { Removal } from "#notes";
import type { Note, Submission } from "#page/authoring/client";

/**
 * What the server may lack of a comment: what is written, or its removal.
 */
export type UnsavedEntry<Kept extends Note> = Submission<Kept> | Removal;
