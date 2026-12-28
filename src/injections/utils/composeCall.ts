/**
 * Writes the function calling a built one with `data`, then with what it is
 * itself given. The script is evaluated once, so its state lasts across calls.
 */
export function composeCall(script: string, data: object): string {
  return `(() => {\n${script}\nreturn (...given) => injected(${JSON.stringify(data)}, ...given);\n})()`;
}
