/**
 * Writes the function calling a built one with `data`, then with what it is
 * itself given, for a tool taking nothing but code.
 */
export function composeCall(script: string, data: object): string {
  return `(...given) => {\n${script}\nreturn injected(${JSON.stringify(data)}, ...given);\n}`;
}
