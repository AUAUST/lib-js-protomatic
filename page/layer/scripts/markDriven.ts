import { assign } from "@auaust/toolkit/object";

import { drivenKey } from "#exchange/constants";

assign(globalThis, { [drivenKey]: true });
