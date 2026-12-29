/**
 * Why a page is told its persona: it has just loaded, its author chose another,
 * or they start over as the same one.
 */
export type PersonaCause = "load" | "choice" | "restart";
