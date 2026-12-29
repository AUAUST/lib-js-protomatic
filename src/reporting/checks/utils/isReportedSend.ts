import { isPlainObject, isString } from "@auaust/toolkit";
import { every } from "@auaust/toolkit/array";
import { values } from "@auaust/toolkit/object";

import type { ReportedSend } from "#reporting/checks/types";

export function isReportedSend(value: unknown): value is ReportedSend {
  return (
    isPlainObject(value) &&
    isString(value.at) &&
    isPlainObject(value.comments) &&
    every(values(value.comments), isString)
  );
}
