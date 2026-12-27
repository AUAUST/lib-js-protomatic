#!/usr/bin/env node
import { driveBrowser } from "#driver";

await driveBrowser(process.argv.slice(2));
