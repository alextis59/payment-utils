import crypto from "node:crypto";
import { assert } from "./assert.js";
import { assertHex, bufferToHex, hexToBuffer } from "./format.js";

function expandDesKey(keyHex) {
  const key = assertHex(keyHex, "DES key");
  if (key.length === 16) {
    return `${key}${key}${key}`;
  }
  if (key.length === 32) {
    return `${key}${key.slice(0, 16)}`;
  }
  if (key.length === 48) {
    return key;
  }
  throw new Error("DES key must be 16, 32, or 48 hex characters");
}

function runCipher(mode, keyHex, blockHex) {
  const expandedKey = hexToBuffer(expandDesKey(keyHex));
  const block = hexToBuffer(assertHex(blockHex, "DES data block", { exactLength: 16 }));
  const factory = mode === "encrypt" ? crypto.createCipheriv : crypto.createDecipheriv;
  const cipher = factory("des-ede3", expandedKey, null);
  cipher.setAutoPadding(false);
  return bufferToHex(Buffer.concat([cipher.update(block), cipher.final()]));
}

export function desEncrypt(keyHex, blockHex) {
  return runCipher("encrypt", keyHex, blockHex);
}

export function desDecrypt(keyHex, blockHex) {
  return runCipher("decrypt", keyHex, blockHex);
}

export function desKeyKcv(keyHex) {
  return desEncrypt(keyHex, "0000000000000000").slice(0, 6);
}

export function hasOddParity(keyHex) {
  const bytes = hexToBuffer(assertHex(keyHex, "DES key"));
  for (const byte of bytes) {
    let bits = 0;
    for (let shift = 0; shift < 8; shift += 1) {
      bits += (byte >> shift) & 1;
    }
    if (bits % 2 === 0) {
      return false;
    }
  }
  return true;
}

export function applyParity(keyHex, parity) {
  const normalized = assertHex(keyHex, "DES key");
  assert(["odd", "even", "no"].includes(parity), "parity must be 'odd', 'even', or 'no'");

  if (parity === "no") {
    return normalized;
  }

  const bytes = Buffer.from(normalized, "hex");
  for (let index = 0; index < bytes.length; index += 1) {
    const withoutLsb = bytes[index] & 0xfe;
    let ones = 0;
    for (let shift = 1; shift < 8; shift += 1) {
      ones += (withoutLsb >> shift) & 1;
    }
    const needsOdd = parity === "odd";
    const lsb = needsOdd ? ((ones % 2 === 0) ? 1 : 0) : ((ones % 2 === 0) ? 0 : 1);
    bytes[index] = withoutLsb | lsb;
  }

  return bufferToHex(bytes);
}
