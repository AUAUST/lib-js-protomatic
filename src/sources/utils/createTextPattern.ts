const gap = String.raw`(?:\s|&nbsp;|\{" "\})+`;

const written: Readonly<Record<string, string>> = {
  "'": String.raw`(?:\\?['’]|&(?:rsquo|apos|#39);)`,
  "’": String.raw`(?:\\?['’]|&(?:rsquo|apos|#39);)`,
  '"': String.raw`(?:\\?"|&quot;)`,
  "&": "&(?:amp;)?",
  "<": "(?:<|&lt;)",
  ">": "(?:>|&gt;)",
};

function writeWord(word: string): string {
  return word
    .split(/(['’"&<>])/u)
    .map((part) => {
      return written[part] ?? RegExp.escape(part);
    })
    .join("");
}

/**
 * Finds words as a template writes them. Only a tag, a quote or a placeholder
 * may end one or two words, as anywhere else they may be code.
 */
export function createTextPattern(words: readonly string[]): RegExp {
  const body = words.map(writeWord).join(gap);

  return words.length > 2
    ? new RegExp(String.raw`(?<![\p{L}\d])${body}(?![\p{L}\d])`, "gu")
    : new RegExp(String.raw`(?<=[>"'\x60}]\s*)${body}(?=\s*[<"'\x60{$])`, "gu");
}
