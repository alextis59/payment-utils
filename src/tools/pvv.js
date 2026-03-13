import { assertDigits, assertHex } from "../internal/format.js";
import { calculatePvvValue } from "../internal/payment.js";

export function calculateVisaPvv({ pan, pin, pvki, pvk }) {
  return calculatePvvValue(
    assertDigits(pan, "pan", { minLength: 13, maxLength: 19 }),
    assertDigits(pin, "pin", { minLength: 4, maxLength: 12 }),
    assertDigits(pvki, "pvki", { exactLength: 1 }),
    assertHex(pvk, "pvk", { exactLength: 32 }),
  );
}
