import { assertHex } from "../internal/format.js";
import { macIso9797Alg3, padIso9797Method1, padIso9797Method2 } from "../internal/payment.js";

export function calculateMacIso9797Alg3({ data, key, paddingMethod = 1 }) {
  const normalizedData = assertHex(data, "data");
  const normalizedKey = assertHex(key, "key", { exactLength: 32 });
  const padded = paddingMethod === 1
    ? padIso9797Method1(normalizedData, 8)
    : padIso9797Method2(normalizedData, 8);

  return macIso9797Alg3(padded, normalizedKey);
}
