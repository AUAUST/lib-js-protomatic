/**
 * What asks for the layer in the pages of a session, unknown to the browser tool.
 */
export const layerOption = "--layer";

/**
 * What asks for what the pages declare to be tried by, without comments, unknown
 * to the browser tool too.
 */
export const tryOption = "--try";

/**
 * The commands of the browser tool that start a session.
 */
export const startingCommands: readonly string[] = ["open", "attach"];
