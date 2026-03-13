import { assertDigits, assertHex } from "../internal/format.js";
import { calculateIbm3624NaturalPin } from "../internal/payment.js";

export function calculateIbm3624Pin({ pan, decimalizationTable, pinLength, pdk }) {
  return calculateIbm3624NaturalPin(
    assertDigits(pan, "pan", { minLength: 13, maxLength: 19 }),
    assertDigits(decimalizationTable, "decimalizationTable", { exactLength: 16 }),
    pinLength,
    assertHex(pdk, "pdk", { exactLength: 16 }),
  );
}
