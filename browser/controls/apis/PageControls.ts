export interface PageControls {
  /**
   * Offers the buttons the page marks, as it stands now.
   */
  refresh: () => void;
  /**
   * Takes the page's buttons in the bar, or gives them back to the page.
   */
  take: (isTaking: boolean) => void;
}
