import { calculateDcvv } from "../src/tools/dcvv.js";
import { assertSingleOutputCases } from "../test-support/assert-cases.js";

assertSingleOutputCases("dcvv", "dCVV calculator matches live dataset", calculateDcvv);
