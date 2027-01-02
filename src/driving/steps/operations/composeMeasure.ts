import { measurerKey } from "#exchange/constants";
import { readInjected } from "#foundation/injections";
import type { ElementRecord } from "#notes";
import type { Privacy } from "#privacy";

/**
 * Writes the call measuring in a page the elements its comments describe, by id,
 * `null` for one on the whole page.
 */
export async function composeMeasure(
  elements: Readonly<Record<string, ElementRecord | null>>,
  privacy: Privacy,
): Promise<string> {
  const script = await readInjected("measureStep");

  return `(() => {\n${script}\nreturn globalThis.${measurerKey}(${JSON.stringify(elements)}, ${JSON.stringify(privacy)});\n})()`;
}
