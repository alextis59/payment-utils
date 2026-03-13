import { extractPinFromPinBlock } from "../src/tools/pin-from-pinblock.js";
import { assertSingleOutputCases } from "../test-support/assert-cases.js";

assertSingleOutputCases("pin-from-pinblock", "PIN extraction from PIN block matches live dataset", (inputs) => extractPinFromPinBlock(inputs).pin);
