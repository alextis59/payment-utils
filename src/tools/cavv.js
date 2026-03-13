import { assertDigits, assertHex, base64EncodeHex, decimalize, xorHex } from "../internal/format.js";
import { desDecrypt, desEncrypt } from "../internal/des.js";
import { sha256 } from "../internal/hash.js";
import { formatCavvJulianDate } from "../internal/payment.js";

export function calculateCavv({ pan, authenticationResultsCode, authenticationMethod, keySet, eci, seed, transactionDate, amount, currencyCode, protocolVersion, key }) {
  const normalizedPan = assertDigits(pan, "pan", { exactLength: 16 });
  const authResultsCode = assertDigits(authenticationResultsCode, "authenticationResultsCode", { exactLength: 1 });
  const authMethod = assertDigits(authenticationMethod, "authenticationMethod", { exactLength: 2 });
  const normalizedKeySet = assertDigits(keySet, "keySet", { exactLength: 2 });
  const normalizedEci = assertDigits(eci, "eci", { exactLength: 2 });
  const normalizedSeed = assertHex(seed, "seed", { exactLength: 4 });
  const julianDate = formatCavvJulianDate(transactionDate);
  const normalizedAmount = assertDigits(amount, "amount", { exactLength: 12 });
  const normalizedCurrency = assertDigits(currencyCode, "currencyCode", { exactLength: 3 });
  const version = assertDigits(protocolVersion, "protocolVersion", { exactLength: 1 });
  const normalizedKey = assertHex(key, "key", { exactLength: 32 });

  const digest = sha256(`${normalizedPan.slice(0, 15)}${normalizedEci.slice(-1)}${normalizedAmount}${normalizedCurrency}${julianDate}`, "text").toUpperCase();
  const panValidationData = decimalize(digest).slice(0, 16);
  const cvvBlock = `${normalizedSeed}${authResultsCode}${authMethod}`.padEnd(16, "0");
  const keyA = normalizedKey.slice(0, 16);
  const keyB = normalizedKey.slice(16);
  const cryptogram = desEncrypt(
    keyA,
    desDecrypt(
      keyB,
      desEncrypt(keyA, xorHex(desEncrypt(keyA, panValidationData), cvvBlock)),
    ),
  );
  const cvv = decimalize(cryptogram).slice(0, 3);
  const amountHex = Number.parseInt(normalizedAmount, 10).toString(16).padStart(10, "0");

  const hex = `0${authResultsCode}${authMethod}${normalizedKeySet}0${cvv}${normalizedSeed}${amountHex}${normalizedCurrency}${julianDate.slice(2)}7${version}00000000`;
  return {
    hex,
    base64: base64EncodeHex(hex),
  };
}
