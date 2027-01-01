/**
 * Whose turn it is in a comment: its author's to answer or judge, that of the
 * next Send, an agent's, or nobody's once settled.
 */
export type Turn = "author" | "send" | "agent" | "nobody";
