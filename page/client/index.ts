export { nameOf } from "#notes";
export { createCommentClient } from "#page/client/factories/createCommentClient.ts";
export { createNoteClient } from "#page/client/factories/createNoteClient.ts";
export { addressIn } from "#page/client/utils/addressIn.ts";
export { isUnanswered } from "#page/client/utils/isUnanswered.ts";
export type {
  CodeVersion,
  CommentTexts,
  Moment,
  Note,
  PageComment,
  Reaction,
  Session,
  Submission,
  Visit,
} from "#notes";
export type { CommentClient } from "#page/client/apis/CommentClient.ts";

export type { NoteClient } from "#page/client/apis/NoteClient.ts";
export type { Saved } from "#page/client/types/Saved.ts";
