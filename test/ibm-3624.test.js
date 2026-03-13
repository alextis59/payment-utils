import { calculateIbm3624Pin } from "../src/tools/ibm-3624.js";
import { assertSingleOutputCases } from "../test-support/assert-cases.js";

assertSingleOutputCases("ibm-3624", "IBM 3624 PIN generation matches live dataset", calculateIbm3624Pin);
