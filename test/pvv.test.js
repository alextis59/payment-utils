import { calculateVisaPvv } from "../src/tools/pvv.js";
import { assertSingleOutputCases } from "../test-support/assert-cases.js";

assertSingleOutputCases("pvv", "Visa PVV matches live dataset", calculateVisaPvv);
