import { filter, first, map, some, toSorted } from "@auaust/toolkit/array";
import { abs } from "@auaust/toolkit/math";

import { createMarkPatterns } from "#project/sources/utils/createMarkPatterns.ts";
import { isTold } from "#project/sources/utils/isTold.ts";
import { rankScripts } from "#project/sources/utils/rankScripts.ts";
import { searchFiles } from "#project/sources/utils/searchFiles.ts";
import { searchLong } from "#project/sources/utils/searchLong.ts";
import { searchPart } from "#project/sources/utils/searchPart.ts";
import { searchWhole } from "#project/sources/utils/searchWhole.ts";
import type { ElementNames } from "#notes";
import type { SourceReader } from "#project/sources/apis";
import type {
  ElementTraits,
  FoundMarkup,
  MarkupSearch,
  Place,
  TextFile,
} from "#project/sources/types";

const fewEnough = 3;

const nearby = 3;

function isWritten({ places }: FoundMarkup): boolean {
  return places.length > 0;
}

function isTelling({ places }: FoundMarkup): boolean {
  return places.length > 0 && places.length <= fewEnough;
}

function areNear(one: Place, other: Place): boolean {
  return one.file === other.file && abs(one.line - other.line) <= nearby;
}

function besideMarks(
  text: FoundMarkup,
  marks: readonly FoundMarkup[],
): FoundMarkup {
  const places = filter(text.places, (place) => {
    return some(marks, (mark) => {
      return some(mark.places, (other) => areNear(place, other));
    });
  });

  return {
    ...text,
    trait: `${text.trait}, beside its id or class`,
    places,
  };
}

/**
 * Finds an element by its text, unless too many places hold it, or it is one of
 * several the element holds and away from its names, as data is: then by the
 * name the fewest do, or else by those of the nearest element holding it.
 */
function findIn(
  files: readonly TextFile[],
  { texts, around, ...names }: ElementTraits,
): Pick<MarkupSearch, "found" | "others"> {
  const pieces = toSorted(
    filter(texts, (text) => {
      return /\p{L}/u.test(text);
    }),
    (one, other) => {
      return other.length - one.length;
    },
  );

  const text = (
    searchWhole(files, pieces) ??
      searchPart(files, pieces) ?? {
        trait: "text",
        places: [],
        isPart: false,
      }
  );

  function search(element: ElementNames): readonly FoundMarkup[] {
    return map(createMarkPatterns(element), ({ trait, pattern }) => {
      return searchFiles(files, trait, pattern);
    });
  }

  function fewest(marks: readonly FoundMarkup[]): FoundMarkup | undefined {
    return first(
      toSorted(filter(marks, isTelling), (one, other) => {
        return one.places.length - other.places.length;
      }),
    );
  }

  const marks = search(names);

  const beside = besideMarks(text, marks);

  if (
    isTelling(text) &&
    (pieces.length < 2 || isWritten(beside) || !some(marks, isTelling))
  ) {
    return { found: text, others: [] };
  }

  const own = fewest([beside, ...marks]);

  if (own) {
    return {
      found: own,
      others: filter([text, ...marks], (other) => other !== own),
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
 * Finds where an element is written, and the scripts of the page naming it: in
 * the files its page loaded, or else in those its server ran to draw any page,
 * or else in any file, by its text alone where the server tells what it ran.
 */
export async function findMarkup(
  element: ElementTraits,
  address: string,
  reader: SourceReader,
): Promise<MarkupSearch> {
  const loaded = await reader.readLoaded(address, element.loaded);

  const search = findIn(loaded, element);

  const named = [element, ...element.around];

  const ranked = rankScripts(loaded, named);

  if (isTold(search)) {
    return {
      ...search,
      isLoaded: true,
      scripts: ranked,
    };
  }

  const isServed = await reader.isServed(address);

  const isLoaded = isServed ? false : null;

  const drawing = await reader.readDrawing();

  const scripts = ranked.length > 0 ? ranked : rankScripts(drawing, named);

  const drawn = findIn(drawing, element);

  if (isTold(drawn)) {
    return {
      ...drawn,
      isLoaded,
      scripts,
    };
  }

  if (!isServed) {
    return {
      ...findIn(await reader.readEvery(), element),
      isLoaded,
      scripts,
    };
  }

  const text = ranked.length > 0
    ? null
    : searchLong(await reader.readEvery(), element.texts);

  return text && isTelling(text)
    ? {
        found: text,
        others: [],
        isLoaded,
        scripts,
      }
    : {
        ...search,
        isLoaded: true,
        scripts,
      };
}
