import { find, first } from "@auaust/toolkit/array";

import { personaKey } from "#page/authoring/visits/constants";
import type { Persona } from "#exchange";

/**
 * Who the author plays, `null` when the project declares no persona.
 */
export function readPersona(): Persona | null {
  const personas = globalThis.protomatic?.personas ?? [];

  const name = sessionStorage.getItem(personaKey);

  return (
    find(personas, (persona) => persona.name === name) ??
    first(personas) ??
    null
  );
}
