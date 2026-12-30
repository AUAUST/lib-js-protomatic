export const allowedOrigin = "https://shop.example";

export const foreignOrigin = "https://foreign.example";

/**
 * How long one call to the browser may take before it hangs. Under the limit of
 * a test, so the call is named: one takes under 100 ms, the machine busy.
 */
export const stepLimit = 4000;

/**
 * How long the browser of an agent may take to close: Chrome alone takes 5 s on
 * a quiet machine and was seen over 10, whatever Protomatic does.
 */
export const closingLimit = 30_000;

/**
 * For a test whose own steps, none slow, add up to nearly the 5 s a test has by
 * default: reloads, saves and commands follow each other in it.
 */
export const longLimit = 15_000;

/**
 * How long Chrome may take to open: under half a second on a quiet machine. A
 * launch was seen past this limit once, which none of the others came near.
 */
export const launchLimit = 30_000;
