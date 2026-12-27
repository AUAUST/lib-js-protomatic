export interface Invocation {
  /**
   * Whether it asks for help on no command in particular.
   */
  readonly isIntroduction: boolean;
  /**
   * The project's own scripts for the pages of the session it starts, `null`
   * when it starts none.
   */
  readonly initScripts: readonly string[] | null;
}
