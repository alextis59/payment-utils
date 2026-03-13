import { calculateSha256 } from "../src/tools/sha256.js";
import { assertSingleOutputCases } from "../test-support/assert-cases.js";

assertSingleOutputCases("sha256", "SHA-256 calculator matches live dataset", calculateSha256);
