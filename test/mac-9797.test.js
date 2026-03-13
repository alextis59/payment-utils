import { calculateMacIso9797Alg3 } from "../src/tools/mac-9797.js";
import { assertSingleOutputCases } from "../test-support/assert-cases.js";

assertSingleOutputCases("mac-9797", "ISO 9797-1 Algorithm 3 MAC matches live dataset", calculateMacIso9797Alg3);
