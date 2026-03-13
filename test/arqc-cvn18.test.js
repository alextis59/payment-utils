import { calculateArqcCvn18 } from "../src/tools/arqc-cvn18.js";
import { assertCustomCases } from "../test-support/assert-cases.js";

assertCustomCases("arqc-cvn18", "ARQC/ARPC CVN 18 matches live dataset", calculateArqcCvn18, (result, outputs, _inputs, assert) => {
  assert.equal(result.arqc, outputs.arqc);
  assert.equal(result.arpc, outputs.arpc);
});
