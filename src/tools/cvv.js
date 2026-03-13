import { assertDigits, assertHex } from "../internal/format.js";
import { calculateSecurityValue } from "../internal/payment.js";

export function calculateCvv({ pan, expiry, serviceCode, cvkA, cvkB }) {
  return calculateSecurityValue(
    assertDigits(pan, "pan", { minLength: 13, maxLength: 19 }),
    assertDigits(expiry, "expiry", { exactLength: 4 }),
    assertDigits(serviceCode, "serviceCode", { exactLength: 3 }),
    assertHex(cvkA, "cvkA", { exactLength: 16 }),
    assertHex(cvkB, "cvkB", { exactLength: 16 }),
  );
}
