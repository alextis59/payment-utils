import { calculateCvv } from "../src/tools/cvv.js";
import { assertSingleOutputCases } from "../test-support/assert-cases.js";

assertSingleOutputCases("cvv", "CVV calculator matches live dataset", calculateCvv);
