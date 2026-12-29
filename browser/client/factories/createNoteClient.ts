import { routes } from "../../../contract/exchange/constants.ts";
import type { NoteClient } from "../apis/NoteClient.ts";
import { askServer } from "../operations/askServer.ts";
import {
  isNoteFile,
  joinNote,
  type Note,
  type NoteFile,
  type SavedNote,
  type Submission,
} from "../../../contract/notes/index.ts";
import type { Saved } from "../types/Saved.ts";

type Progress = Pick<Saved<Note>, "handled" | "sent" | "tags">;

/**
 * What was sent, handled and named, missing where the server knows of none.
 */
function readProgress({
  handled = {},
  sent = {},
  tags = [],
}: NoteFile & Partial<Progress>): Progress {
  return {
    handled,
    sent,
    tags,
  };
}

/**
 * `readNote` reads a note as this version of the layer writes it.
 */
export function createNoteClient<Kept extends Note>(
  address: string,
  readNote: (saved: SavedNote) => Kept,
): NoteClient<Kept> {
  async function read(): Promise<Saved<Kept>> {
    const response = await askServer(address, routes.readComments);

    const file: unknown = await response.json();

    if (!isNoteFile(file)) {
      throw new Error(`${response.url} holds no list of comments`);
    }

    return {
      submissions: file.comments.map((saved) =>
        joinNote(saved, file, readNote),
      ),
      ...readProgress(file),
    };
  }

  async function save(submission: Submission<Kept>): Promise<void> {
    await askServer(address, routes.saveComment, { body: submission });
  }

  async function remove(id: string): Promise<void> {
    await askServer(address, routes.removeComment, { name: id });
  }

  return {
    read,
    save,
    remove,
  };
}
