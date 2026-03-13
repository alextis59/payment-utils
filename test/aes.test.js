import { runAesCalculator } from "../src/tools/aes.js";
import { assertSingleOutputCases } from "../test-support/assert-cases.js";

assertSingleOutputCases("aes", "AES calculator matches live dataset", runAesCalculator);
