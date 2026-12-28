/**
 * The global a page holds when an agent drives it, which keeps the layer away.
 */
export const drivenKey = "protomaticDriven";

/**
 * What asks for the layer in the pages of a session, unknown to the browser tool.
 */
export const layerOption = "--layer";

/**
 * The commands of the browser tool that start a session.
 */
export const startingCommands: readonly string[] = ["open", "attach"];
