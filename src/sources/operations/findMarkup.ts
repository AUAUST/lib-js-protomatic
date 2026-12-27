import { createMarkPatterns } from "#sources/utils/createMarkPatterns.ts";
import { searchFiles } from "#sources/utils/searchFiles.ts";
import { searchPart } from "#sources/utils/searchPart.ts";
import { searchWhole } from "#sources/utils/searchWhole.ts";
import type { SourceReader } from "#sources/apis";
import type {
  ElementTraits,
  FoundMarkup,
  MarkupSearch,
  Place,
} from "#sources/types";

const fewEnough = 3;

const nearby = 3;

function isWritten({ places }: FoundMarkup): boolean {
  return places.length > 0;
}

function isTelling({ places }: FoundMarkup): boolean {
  return places.length > 0 && places.length <= fewEnough;
}

function areNear(one: Place, other: Place): boolean {
  return one.file === other.file && Math.abs(one.line - other.line) <= nearby;
}

function besideMarks(
  text: FoundMarkup,
  marks: readonly FoundMarkup[],
): FoundMarkup {
  const places = text.places.filter((place) => {
    return marks.some((mark) => {
      return mark.places.some((other) => areNear(place, other));
    });
  });

  return {
    ...text,
    trait: `${text.trait}, beside its id or class`,
    places,
  };
}

/**
 * Finds an element by its text, or when too many places hold it, by whatever of
 * its text, id, classes and tag the fewest do. Files the pages loaded go first.
 */
export async function findMarkup(
  { tag, id, classes, texts }: ElementTraits,
  address: string,
  reader: SourceReader,
): Promise<MarkupSearch> {
  const loaded = await reader.readLoaded(address);

  const pieces = texts
    .filter((text) => /\p{L}/u.test(text))
    .toSorted((one, other) => other.length - one.length);

  const text = (
    searchWhole(loaded, pieces) ??
      searchWhole(await reader.readEvery(), pieces) ??
      searchPart(loaded, pieces) ??
      searchPart(await reader.readEvery(), pieces) ?? {
        trait: "text",
        places: [],
        isPart: false,
      }
  );

  if (isTelling(text)) {
    return { found: text, others: [] };
  }

  const every = await reader.readEvery();

  const marks = createMarkPatterns({
    tag,
    id,
    classes,
  }).map(({ trait, pattern }) => {
    const found = searchFiles(loaded, trait, pattern);

    return isWritten(found) ? found : searchFiles(every, trait, pattern);
  });

  const others = [text, ...marks];

  const [found = null] = [besideMarks(text, marks.slice(0, -1)), ...marks]
    .filter(isTelling)
    .toSorted((one, other) => one.places.length - other.places.length);

  return { found, others: others.filter((other) => other !== found) };
}
