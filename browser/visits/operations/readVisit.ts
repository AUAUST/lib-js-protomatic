import type { Session, Visit } from "../../client/index.ts";
import { createId } from "../utils/createId.ts";

const key = "protomatic:session";

export function readVisit(): { visit: Visit; session: Session } {
  const session = { id: sessionStorage.getItem(key) ?? createId() };

  sessionStorage.setItem(key, session.id);

  return {
    session,
    visit: {
      id: createId(),
      session: session.id,
      address: location.href,
      title: document.title,
    },
  };
}
