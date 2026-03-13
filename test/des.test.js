import { runDesCalculator } from "../src/tools/des.js";
import { assertSingleOutputCases } from "../test-support/assert-cases.js";

assertSingleOutputCases("des", "DES calculator matches live dataset", runDesCalculator);
