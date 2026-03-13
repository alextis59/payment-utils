import { assertDigits, assertHex } from "../internal/format.js";
import { calculatePvvValue } from "../internal/payment.js";

export function findPinsForPvv({ pvv, pan, pvki, pvk }) {
  const normalizedPvv = assertDigits(pvv, "pvv", { exactLength: 4 });
  const normalizedPan = assertDigits(pan, "pan", { minLength: 13, maxLength: 19 });
  const normalizedPvki = assertDigits(pvki, "pvki", { exactLength: 1 });
  const normalizedPvk = assertHex(pvk, "pvk", { exactLength: 32 });

  const matches = [];
  for (let candidate = 0; candidate < 9999; candidate += 1) {
    const pin = String(candidate).padStart(4, "0");
    if (calculatePvvValue(normalizedPan, pin, normalizedPvki, normalizedPvk) === normalizedPvv) {
      matches.push(pin);
    }
  }
  return matches;
}
