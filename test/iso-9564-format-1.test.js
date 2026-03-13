import { buildIso9564Format1PinBlock } from "../src/tools/iso-9564-format-1.js";
import { assertSingleOutputCases } from "../test-support/assert-cases.js";

assertSingleOutputCases("iso-9564-format-1", "ISO 9564 format 1 matches live dataset", buildIso9564Format1PinBlock);
