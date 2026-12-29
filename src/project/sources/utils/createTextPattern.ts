import { join, map } from "@auaust/toolkit/array";
import { escapeRegExp, raw, split } from "@auaust/toolkit/string";

const gap = raw`(?:\s|&nbsp;|\{" "\})+`;

const written: Readonly<Record<string, string>> = {
  "'": raw`(?:\\?['’]|&(?:rsquo|apos|#39);)`,
  "’": raw`(?:\\?['’]|&(?:rsquo|apos|#39);)`,
  '"': raw`(?:\\?"|&quot;)`,
  "&": "&(?:amp;)?",
  "<": "(?:<|&lt;)",
  ">": "(?:>|&gt;)",
};

function writeWord(word: string): string {
  return join(
    map(split(word, /(['’"&<>])/u), (part) => {
      return written[part] ?? escapeRegExp(part);
    }),
    "",
  );
}

/**
 * Finds words as a template writes them. Only a tag, a quote or a placeholder
 * may end one or two words, as anywhere else they may be code.
 */
export function createTextPattern(words: readonly string[]): RegExp {
  const body = join(map(words, writeWord), gap);

  return words.length > 2
    ? new RegExp(raw`(?<![\p{L}\d])${body}(?![\p{L}\d])`, "gu")
    : new RegExp(raw`(?<=[>"'\x60}]\s*)${body}(?=\s*[<"'\x60{$])`, "gu");
}
