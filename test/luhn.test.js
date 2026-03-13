import { validateLuhnPan } from "../src/tools/luhn.js";
import { assertCustomCases } from "../test-support/assert-cases.js";
import { getLuhnCheckDigit } from "../src/internal/format.js";

assertCustomCases("luhn", "Luhn validation matches live dataset", (inputs) => ({
  valid: validateLuhnPan(inputs.pan),
  message: `Invalid, last digit must be ${getLuhnCheckDigit(inputs.pan, true)}`,
}), (result, outputs, _inputs, assert) => {
  assert.equal(result.valid, false);
  assert.equal(result.message, outputs.result);
});
