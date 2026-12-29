/**
 * An error a script of the page threw, where the page runs it.
 */
export interface PageError {
  message: string;
  address: string;
  line: number;
  column: number;
}
