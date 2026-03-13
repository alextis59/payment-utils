import { calculateCavv } from "../src/tools/cavv.js";
import { assertCustomCases } from "../test-support/assert-cases.js";

assertCustomCases("cavv", "CAVV calculator matches live dataset", calculateCavv, (result, outputs, _inputs, assert) => {
  assert.equal(result.hex, outputs.hex);
  assert.equal(result.base64, outputs.base64);
});
