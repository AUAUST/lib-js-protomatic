import { createMarkPatterns } from "#sources/utils/createMarkPatterns.ts";
import { rankScripts } from "#sources/utils/rankScripts.ts";
import { searchFiles } from "#sources/utils/searchFiles.ts";
import { searchPart } from "#sources/utils/searchPart.ts";
import { searchWhole } from "#sources/utils/searchWhole.ts";
import type { SourceReader } from "#sources/apis";
import type {
  ElementNames,
  ElementTraits,
  FoundMarkup,
  MarkupSearch,
  Place,
  TextFile,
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
 * Finds an element in these files by its text, or when too many places hold
 * it, by the name the fewest do, or else by those of the nearest element
 * holding it that tell one.
 */
function findIn(
  files: readonly TextFile[],
  { texts, around, ...names }: ElementTraits,
): Pick<MarkupSearch, "found" | "others"> {
  const pieces = texts
    .filter((text) => /\p{L}/u.test(text))
    .toSorted((one, other) => other.length - one.length);

  const text = (
    searchWhole(files, pieces) ??
      searchPart(files, pieces) ?? {
        trait: "text",
        places: [],
        isPart: false,
      }
  );

  if (isTelling(text)) {
    return { found: text, others: [] };
  }

  function search(element: ElementNames): readonly FoundMarkup[] {
    return createMarkPatterns(element).map(({ trait, pattern }) => {
      return searchFiles(files, trait, pattern);
    });
  }

  function fewest(marks: readonly FoundMarkup[]): FoundMarkup | undefined {
    return marks
      .filter(isTelling)
      .toSorted((one, other) => one.places.length - other.places.length)
      .at(0);
  }

  const marks = search(names);

  const own = fewest([besideMarks(text, marks), ...marks]);

  if (own) {
    return {
      found: own,
      others: [text, ...marks].filter((other) => other !== own),
    };
  }

  for (const holder of around) {
    const found = fewest(search(holder));

    if (found) {
      return {
        found: { ...found, trait: `${found.trait}, around it` },
        others: [text, ...marks],
      };
    }
  }

  return { found: null, others: [text, ...marks] };
}

/**
 * Finds where an element is written, in files its page did not load only when no
 * file it loaded tells it, and the scripts of the page naming it.
 */
export async function findMarkup(
  element: ElementTraits,
  address: string,
  reader: SourceReader,
): Promise<MarkupSearch> {
  const loaded = await reader.readLoaded(address, element.loaded);

  const scripts = rankScripts(loaded, [element, ...element.around]);

  const search = findIn(loaded, element);

  if (search.found || search.others.some(isWritten) || scripts.length > 0) {
    return {
      ...search,
      isLoaded: true,
      scripts,
    };
  }

  return {
    ...findIn(await reader.readEvery(), element),
    isLoaded: false,
    scripts,
  };
}
