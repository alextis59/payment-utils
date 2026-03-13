import { calculateArqcMchip } from "../src/tools/arqc-mchip.js";
import { assertCustomCases } from "../test-support/assert-cases.js";

assertCustomCases("arqc-mchip", "M/Chip ARQC/ARPC matches live dataset", calculateArqcMchip, (result, outputs, _inputs, assert) => {
  assert.equal(result.arqc, outputs.arqc);
  assert.equal(result.arpc, outputs.arpc);
});
