import type { AskedAction } from "#page/features/sharing/types/AskedAction.ts";

/**
 * What the shared bar asks of a page: `act` tells it was chosen, `reread` that
 * another one saved something.
 */
export type Asked = AskedAction | { what: "act" } | { what: "reread" };
