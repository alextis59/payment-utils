import { findPinsForPvv } from "../src/tools/pin-for-pvv.js";
import { assertSingleOutputCases } from "../test-support/assert-cases.js";

assertSingleOutputCases("pin-for-pvv", "PIN search for PVV matches live dataset", (inputs) => findPinsForPvv(inputs).join("; "));
