import { runBitwiseCalculator } from "../src/tools/bitwise.js";
import { assertSingleOutputCases } from "../test-support/assert-cases.js";

assertSingleOutputCases("bitwise", "Bitwise calculator matches live dataset", runBitwiseCalculator);
