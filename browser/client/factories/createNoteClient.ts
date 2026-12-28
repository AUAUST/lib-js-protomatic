import type { NoteClient } from "../apis/NoteClient.ts";
import { askServer } from "../operations/askServer.ts";
import type { Note } from "../types/Note.ts";
import type { Saved } from "../types/Saved.ts";
import type { Submission } from "../types/Submission.ts";
import { isCommentFile, joinSubmissions } from "../utils/joinSubmissions.ts";

/**
 * `complete` answers a note as this version of the layer writes it, `null` when
 * what is saved is none.
 */
export function createNoteClient<Kept extends Note>(
  address: string,
  complete: (saved: unknown) => Kept | null,
): NoteClient<Kept> {
  async function read(): Promise<Saved<Kept>> {
    const response = await askServer(address, "comments", "GET");

    const file: unknown = await response.json();

    if (!isCommentFile(file)) {
      throw new Error(`${response.url} holds no list of comments`);
    }

    return {
      submissions: joinSubmissions(file, complete),
      handled: file.handled ?? {},
    };
  }

  async function save(submission: Submission<Kept>): Promise<void> {
    await askServer(address, "comments", "POST", submission);
  }

  async function remove(id: string): Promise<void> {
    await askServer(address, `comments/${encodeURIComponent(id)}`, "DELETE");
  }

  return {
    read,
    save,
    remove,
  };
}
