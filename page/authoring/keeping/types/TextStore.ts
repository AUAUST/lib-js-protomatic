/**
 * What of a browser's storage the layer writes in.
 */
export type TextStore = Pick<
  Storage,
  "length" | "key" | "getItem" | "setItem" | "removeItem"
>;
