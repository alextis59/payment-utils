import { assertHex, xorHex } from "../internal/format.js";
import { desDecrypt, desEncrypt } from "../internal/des.js";
import { padIso9797Method1, padIso9797Method2 } from "../internal/payment.js";

export function runDesCalculator({ data, key, operation = "encrypt", mode = "ecb", paddingMethod = 1, iv = "0000000000000000" }) {
  const normalizedKey = assertHex(key, "key");
  let working = assertHex(data, "data");

  if (operation === "decrypt") {
    if (working.length < 16 || working.length % 16 !== 0) {
      throw new Error("Encrypted DES data must be a non-empty multiple of 8 bytes");
    }
  } else {
    if (paddingMethod === 1) {
      working = padIso9797Method1(working, 8);
    } else if (paddingMethod === 2) {
      working = padIso9797Method2(working, 8);
    } else {
      throw new Error("paddingMethod must be 1 or 2");
    }
  }

  if (mode === "ecb") {
    const transform = operation === "encrypt" ? desEncrypt : desDecrypt;
    let output = "";
    for (const block of working.match(/.{16}/g) ?? []) {
      output += transform(normalizedKey, block);
    }
    return operation === "decrypt" && paddingMethod === 2 ? output.replace(/80+$/, "") : output;
  }

  if (mode !== "cbc") {
    throw new Error("mode must be 'ecb' or 'cbc'");
  }

  let temp = assertHex(iv, "iv", { exactLength: 16 });
  let output = "";

  if (operation === "encrypt") {
    for (const block of working.match(/.{16}/g) ?? []) {
      temp = desEncrypt(normalizedKey, xorHex(block, temp));
      output += temp;
    }
    return output;
  }

  for (const block of working.match(/.{16}/g) ?? []) {
    output += xorHex(desDecrypt(normalizedKey, block), temp);
    temp = block;
  }

  return paddingMethod === 2 ? output.replace(/80+$/, "") : output;
}
