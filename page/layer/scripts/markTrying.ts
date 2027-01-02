import { assign } from "@auaust/toolkit/object";

import { drivenKey, tryingKey } from "#exchange/constants";

assign(globalThis, { [drivenKey]: true, [tryingKey]: true });
