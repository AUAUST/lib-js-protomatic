import {
  filter,
  includes,
  map,
  toDeduplicated,
  toSorted,
} from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";

import type { ReportLog } from "#reporting/checks/apis";
import type { Report, ReportedSend } from "#reporting/checks/types";

interface LoggedReport extends Report {
  touched: Set<string>;
}

interface Start {
  /**
   * When its comment had last changed.
   */
  changed: string;
  report: LoggedReport;
}

export function createReportLog(): ReportLog {
  let last: LoggedReport | null = null;

  /**
   * By the id of each comment left open.
   */
  let starts: ReadonlyMap<string, Start> = new Map();

  function list(): readonly LoggedReport[] {
    const reports = toDeduplicated(
      map([...starts.values()], ({ report }) => report),
    );

    return toSorted(reports, (one, other) => {
      return one.sent.localeCompare(other.sent);
    });
  }

  function add(
    { at, comments }: ReportedSend,
    texts: Report["texts"],
    before: Report["before"],
  ): void {
    const report = {
      sent: at,
      touched: new Set<string>(),
      texts,
      before,
    };

    last = report;

    starts = new Map(
      map(entries(comments), ([id, changed]) => {
        const start = starts.get(id);

        return [
          id,
          start?.changed === changed ? start : { changed, report },
        ] as const;
      }),
    );
  }

  function touch(file: string): void {
    last?.touched.add(file);

    for (const report of list()) {
      report.touched.add(file);
    }
  }

  function keep(comments: readonly string[]): ReturnType<ReportLog["keep"]> {
    starts = new Map(filter([...starts], ([id]) => includes(comments, id)));

    const started = map(list(), (report) => {
      return {
        report,
        comments: filter(comments, (id) => starts.get(id)?.report === report),
      };
    });

    return started.length === 0 && last
      ? [{ report: last, comments: [] }]
      : started;
  }

  return {
    latest: () => last,
    oldest: () => {
      return list()[0] ?? last;
    },
    add,
    touch,
    keep,
  };
}
