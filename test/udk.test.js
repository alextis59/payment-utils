import { deriveUdk } from "../src/tools/udk.js";
import { assertSingleOutputCases } from "../test-support/assert-cases.js";

assertSingleOutputCases("udk", "UDK derivation matches live dataset", deriveUdk);
