import { map } from "@auaust/toolkit/array";

import { routes } from "#exchange/constants";
import {
  isNoteFile,
  joinNote,
  type Note,
  type NoteFile,
  type Removal,
  type SavedNote,
  type Submission,
} from "#notes";
import { askServer } from "#page/authoring/client/operations/askServer.ts";
import type { NoteClient } from "#page/authoring/client/apis";
import type { Saved } from "#page/authoring/client/types";

type Progress = Pick<Saved<Note>, "answers" | "sent" | "told" | "tags">;

/**
 * What was sent, answered, told and named, missing where the server knows of none.
 */
function readProgress({
  answers = {},
  sent = {},
  told = {},
  tags = [],
}: NoteFile & Partial<Progress>): Progress {
  return {
    answers,
    sent,
    told,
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
      submissions: map(file.comments, (saved) => {
        return joinNote(saved, file, readNote);
      }),
      ...readProgress(file),
    };
  }

  async function save(submission: Submission<Kept>): Promise<void> {
    await askServer(address, routes.saveComment, { body: submission });
  }

  async function remove(id: string, removal: Removal): Promise<void> {
    await askServer(address, routes.removeComment, {
      name: id,
      body: removal,
    });
  }

  return {
    read,
    save,
    remove,
  };
}
