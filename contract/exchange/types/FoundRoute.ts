import type { RouteName } from "#exchange/types/RouteName.ts";

export interface FoundRoute {
  route: RouteName;
  /**
   * What a named route is about, empty for the others.
   */
  name: string;
}
