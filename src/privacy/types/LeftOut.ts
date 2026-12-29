import type { Privacy } from "#privacy/types/Privacy.ts";

/**
 * What a page held of what its project keeps private, by the names the project
 * gives the elements, and those the address gives the parameters.
 */
export type LeftOut = Omit<Privacy, "storage">;
