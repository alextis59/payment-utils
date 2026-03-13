import { calculateSha1 } from "../src/tools/sha1.js";
import { assertSingleOutputCases } from "../test-support/assert-cases.js";

assertSingleOutputCases("sha1", "SHA-1 calculator matches live dataset", calculateSha1);
