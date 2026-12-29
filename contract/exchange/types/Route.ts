import type { routes } from "#exchange/constants";
import type { RouteName } from "#exchange/types/RouteName.ts";

export type Route = (typeof routes)[RouteName];
