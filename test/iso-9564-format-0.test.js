import { buildIso9564Format0PinBlock } from "../src/tools/iso-9564-format-0.js";
import { assertSingleOutputCases } from "../test-support/assert-cases.js";

assertSingleOutputCases("iso-9564-format-0", "ISO 9564 format 0 matches live dataset", buildIso9564Format0PinBlock);
