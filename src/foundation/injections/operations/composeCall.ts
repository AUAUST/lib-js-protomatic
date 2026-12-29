import { readInjected } from "#foundation/injections/operations/readInjected.ts";

/**
 * Writes the function calling the built one of that name with `data`, then
 * with what it is itself given. The script is evaluated once, so its state
 * lasts across calls.
 */
export async function composeCall(
  name: string,
  data: unknown,
): Promise<string> {
  const script = await readInjected(name);

  return `(() => {\n${script}\nreturn (...given) => injected.${name}(${JSON.stringify(data)}, ...given);\n})()`;
}
