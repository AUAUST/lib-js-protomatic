export type { CommentClient } from "./apis/CommentClient.ts";
export type { NoteClient } from "./apis/NoteClient.ts";
export { createNoteClient } from "./factories/createNoteClient.ts";
export { addressIn } from "./utils/addressIn.ts";
export { isUnanswered } from "./utils/isUnanswered.ts";
export { createCommentClient } from "./factories/createCommentClient.ts";
export type { Saved } from "./types/Saved.ts";

export { nameOf } from "../../contract/notes/index.ts";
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
} from "../../contract/notes/index.ts";
