export interface CommentClient {
  count: () => Promise<number>;
  send: () => Promise<void>;
}
