import { andHex, assertHex, notHex, orHex, xorHex } from "../internal/format.js";

export function runBitwiseCalculator({ operation, dataA, dataB = "" }) {
  const left = assertHex(dataA, "dataA", { maxLength: 16 });

  if (operation === "not") {
    return notHex(left).slice(0, left.length);
  }

  const right = assertHex(dataB, "dataB", { exactLength: left.length, maxLength: 16 });
  if (operation === "xor") {
    return xorHex(left, right);
  }
  if (operation === "and") {
    return andHex(left, right);
  }
  if (operation === "or") {
    return orHex(left, right);
  }

  throw new Error("operation must be xor, and, or, or not");
}
