import crypto from "node:crypto";
import { assertHex, bufferToHex, hexToBuffer } from "./format.js";

function getAlgorithm(keyHex) {
  const key = assertHex(keyHex, "AES key");
  if (key.length === 32) {
    return "aes-128-ecb";
  }
  if (key.length === 48) {
    return "aes-192-ecb";
  }
  if (key.length === 64) {
    return "aes-256-ecb";
  }
  throw new Error("AES key must be 32, 48, or 64 hex characters");
}

function runAesBlock(mode, keyHex, blockHex) {
  const algorithm = getAlgorithm(keyHex);
  const key = hexToBuffer(keyHex);
  const block = hexToBuffer(assertHex(blockHex, "AES data block", { exactLength: 32 }));
  const factory = mode === "encrypt" ? crypto.createCipheriv : crypto.createDecipheriv;
  const cipher = factory(algorithm, key, null);
  cipher.setAutoPadding(false);
  return bufferToHex(Buffer.concat([cipher.update(block), cipher.final()]));
}

export function aesEncryptBlock(keyHex, blockHex) {
  return runAesBlock("encrypt", keyHex, blockHex);
}

export function aesDecryptBlock(keyHex, blockHex) {
  return runAesBlock("decrypt", keyHex, blockHex);
}
