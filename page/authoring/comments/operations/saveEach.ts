import { readFailure } from "#page/authoring/client";

/**
 * Saves the others when the server refuses one, and none more once it
 * does not answer.
 *
 * @throws {unknown} What the first one not saved failed with.
 */
export async function saveEach<Entry>(
  entries: ReadonlyMap<string, Entry>,
  save: (id: string, entry: Entry) => Promise<void>,
): Promise<void> {
  const refusals: unknown[] = [];

  for (const [id, entry] of entries) {
    try {
      await save(id, entry);
    } catch (error) {
      if (readFailure(error) !== "refused") {
        throw error;
      }

      refusals.push(error);
    }
  }

  if (refusals.length > 0) {
    throw refusals[0];
  }
}
