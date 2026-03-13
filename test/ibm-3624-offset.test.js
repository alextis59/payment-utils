import { calculateIbm3624PinOffset } from "../src/tools/ibm-3624-offset.js";
import { assertSingleOutputCases } from "../test-support/assert-cases.js";

assertSingleOutputCases("ibm-3624-offset", "IBM 3624 offset matches live dataset", calculateIbm3624PinOffset);
