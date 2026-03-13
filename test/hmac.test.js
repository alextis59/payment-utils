import { calculateHmac } from "../src/tools/hmac.js";
import { assertSingleOutputCases } from "../test-support/assert-cases.js";

assertSingleOutputCases("hmac", "HMAC calculator matches live dataset", calculateHmac);
