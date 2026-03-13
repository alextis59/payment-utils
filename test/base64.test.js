import { runBase64Calculator } from "../src/tools/base64.js";
import { assertSingleOutputCases } from "../test-support/assert-cases.js";

assertSingleOutputCases("base64", "Base64 calculator matches live dataset", runBase64Calculator);
