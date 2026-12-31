import type { PageMember } from "#page/features/sharing/ports";
import type { PageNews } from "#page/features/sharing/types";

/**
 * Does in this page what its author did in another one.
 */
export function followNews(member: PageMember | null, news: PageNews): void {
  if (news.type === "call") {
    member?.closeBar();
  } else if (news.type === "stop") {
    member?.stopPicking();
  } else if (news.type === "pick") {
    member?.pick(news.text);
  } else if (news.type === "open") {
    member?.release(news.id);
  } else {
    member?.forgetText(news.text);
  }
}
