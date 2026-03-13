import { assertDigits, assertHex, base64EncodeHex } from "../internal/format.js";
import { sha1 } from "../internal/hash.js";
import { calculateSecurityValue, normalizeSpaAavMode } from "../internal/payment.js";

export function calculateSpaAavCvc2({ merchantName, pan, mode, acsId, authenticationMethod, sequenceNumber, keyIndex, key }) {
  const normalizedMode = normalizeSpaAavMode(mode);
  const normalizedPan = assertDigits(pan, "pan", { exactLength: 16 });
  const normalizedAcsId = assertDigits(acsId, "acsId", { minLength: 1, maxLength: 2 }).padStart(2, "0");
  const normalizedAuthMethod = assertDigits(authenticationMethod, "authenticationMethod", { exactLength: 1 });
  const normalizedSequenceNumber = assertHex(sequenceNumber, "sequenceNumber", { exactLength: 8 });
  const normalizedKeyIndex = assertDigits(keyIndex, "keyIndex", { minLength: 1, maxLength: 2 });
  const normalizedKey = assertHex(key, "key", { exactLength: 32 });

  const modeTag = normalizedMode === "1" ? "8C" : "86";
  const merchantHash = sha1(merchantName, "text").slice(0, 16).toUpperCase();
  const serviceCode = `${normalizedAuthMethod}${normalizedMode === "1" ? 40 : 34}`;
  let expiry = Number.parseInt(normalizedSequenceNumber, 16).toString();
  expiry = expiry.length < 4 ? expiry.padStart(4, "0") : expiry.slice(0, 4);
  const cvc2 = calculateSecurityValue(normalizedPan, expiry, serviceCode, normalizedKey.slice(0, 16), normalizedKey.slice(16));
  const hex = `${modeTag}${merchantHash}${normalizedAcsId}${normalizedAuthMethod}${normalizedKeyIndex}${normalizedSequenceNumber}0${cvc2}000000`;
  return base64EncodeHex(hex);
}
