import { assertDigits, assertHex } from "../internal/format.js";
import { deriveToolUdk } from "../internal/payment.js";

export function deriveUdk({ masterKey, pan, panSequenceNumber, method = "a", parity = "odd" }) {
  return deriveToolUdk(
    assertHex(masterKey, "masterKey", { exactLength: 32 }),
    assertDigits(pan, "pan", { minLength: 13, maxLength: 19 }),
    assertHex(panSequenceNumber, "panSequenceNumber", { exactLength: 2 }),
    method,
    parity,
  );
}
