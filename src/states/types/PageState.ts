/**
 * What a page kept in its browser, by key.
 */
export interface PageState {
  session: Readonly<Record<string, string>>;
  local: Readonly<Record<string, string>>;
}
