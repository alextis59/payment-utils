import crypto from "node:crypto";
import { assert } from "./assert.js";
import { assertHex } from "./format.js";

function toHashBuffer(data, mode) {
  if (mode === "hex") {
    return Buffer.from(assertHex(data, "data"), "hex");
  }
  assert(mode === "text", "mode must be 'text' or 'hex'");
  return Buffer.from(data, "latin1");
}

export function sha1(data, mode = "text") {
  return crypto.createHash("sha1").update(toHashBuffer(data, mode)).digest("hex");
}

export function sha256(data, mode = "text") {
  return crypto.createHash("sha256").update(toHashBuffer(data, mode)).digest("hex");
}

export function hmac(data, keyHex, algorithm = "sha1", mode = "text") {
  assert(["sha1", "sha256"].includes(algorithm), "algorithm must be 'sha1' or 'sha256'");
  const key = Buffer.from(assertHex(keyHex, "key"), "hex");
  return crypto.createHmac(algorithm, key).update(toHashBuffer(data, mode)).digest("hex");
}

export function base64Transform(data, operation = "encode", mode = "text") {
  if (operation === "encode") {
    const buffer = mode === "hex" ? Buffer.from(assertHex(data, "data"), "hex") : Buffer.from(data, "latin1");
    return buffer.toString("base64");
  }

  assert(operation === "decode", "operation must be 'encode' or 'decode'");
  const buffer = Buffer.from(data, "base64");
  return mode === "hex" ? buffer.toString("hex") : buffer.toString("latin1");
}

export function hexToBase64(hex) {
  return Buffer.from(assertHex(hex, "hex value"), "hex").toString("base64");
}

export function base64ToLatin1(base64) {
  return hexToAscii(base64DecodeToHex(base64));
}
