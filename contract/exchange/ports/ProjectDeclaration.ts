import type {
  Persona,
  PersonaCause,
  ProjectAction,
  Variant,
} from "#exchange/types";

/**
 * What a project tells the layer of its pages, set as `window.protomatic`
 * in development.
 */
export interface ProjectDeclaration {
  /**
   * Those the page can be tried as, the first one until another is chosen.
   */
  personas?: readonly Persona[];

  /**
   * Makes the page that of a persona, told as the page loads and at each change.
   */
  applyPersona?(persona: Persona, cause: PersonaCause): unknown;

  /**
   * The layouts compared on the page, the first one until another is chosen.
   */
  variants?: readonly Variant[];

  /**
   * Draws a variant, told as the page loads and at each change.
   */
  applyVariant?(variant: Variant): unknown;

  /**
   * Those its author runs from the bar.
   */
  actions?: readonly ProjectAction[];

  /**
   * What holds as long as the author stays the same, such as who is signed in.
   * Its answer is saved as JSON, as those below.
   */
  session?(): unknown;

  /**
   * What holds for the page as loaded, such as its template.
   */
  visit?(): unknown;

  /**
   * What may change at any moment, such as the step open or the cart.
   */
  comment?(): unknown;
}
