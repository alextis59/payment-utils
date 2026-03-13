import { calculateSpaAavCvc2 } from "../src/tools/spa-aav-cvc2.js";
import { assertSingleOutputCases } from "../test-support/assert-cases.js";

assertSingleOutputCases("spa-aav-cvc2", "SPA AAV (CVC2) calculator matches live dataset", calculateSpaAavCvc2);
