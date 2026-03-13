import { calculateArqcCvn10 } from "../src/tools/arqc-cvn10.js";
import { assertCustomCases } from "../test-support/assert-cases.js";

assertCustomCases("arqc-cvn10", "ARQC/ARPC CVN 10 matches live dataset", calculateArqcCvn10, (result, outputs, _inputs, assert) => {
  assert.equal(result.arqc, outputs.arqc);
  assert.equal(result.arpc, outputs.arpc);
});
