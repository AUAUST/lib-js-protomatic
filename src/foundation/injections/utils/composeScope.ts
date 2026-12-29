/**
 * Keeps what a script declares from the code around it.
 */
export function composeScope(script: string): string {
  return `(() => {\n${script}\n})();\n`;
}
