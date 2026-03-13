import { assertDigits, assertHex, formatDateYYMMDD } from "../internal/format.js";
import { calculateSessionKeyForVisaCvn18, deriveCommonUdk, macIso9797Alg3, padIso9797Method2 } from "../internal/payment.js";

export function calculateArqcCvn18({
  pan,
  panSequenceNumber = "0",
  amountAuthorized,
  amountOther,
  countryCode,
  tvr,
  currencyCode,
  transactionDate,
  transactionType,
  unpredictableNumber,
  aip,
  atc,
  iad,
  csu,
  imk,
}) {
  const udk = deriveCommonUdk(
    assertDigits(pan, "pan", { exactLength: 16 }),
    assertDigits(panSequenceNumber, "panSequenceNumber", { minLength: 1, maxLength: 1 }),
    assertHex(imk, "imk", { exactLength: 32 }),
  );

  const normalizedAtc = assertHex(atc, "atc", { exactLength: 4 });
  const sessionKey = calculateSessionKeyForVisaCvn18(udk, normalizedAtc);
  const data = [
    assertDigits(amountAuthorized, "amountAuthorized", { exactLength: 12 }),
    assertDigits(amountOther, "amountOther", { exactLength: 12 }),
    assertDigits(countryCode, "countryCode", { exactLength: 3 }).padStart(4, "0"),
    assertHex(tvr, "tvr", { exactLength: 10 }),
    assertDigits(currencyCode, "currencyCode", { exactLength: 3 }).padStart(4, "0"),
    formatDateYYMMDD(transactionDate),
    assertDigits(transactionType, "transactionType", { exactLength: 2 }),
    assertHex(unpredictableNumber, "unpredictableNumber", { exactLength: 8 }),
    assertHex(aip, "aip", { exactLength: 4 }),
    normalizedAtc,
    assertHex(iad, "iad", { minLength: 14, maxLength: 64 }),
  ].join("");

  const arqc = macIso9797Alg3(padIso9797Method2(data, 8), sessionKey);
  const normalizedCsu = assertHex(csu, "csu", { exactLength: 8 });
  const arpc = `${macIso9797Alg3(padIso9797Method2(`${arqc}${normalizedCsu}`, 8), sessionKey).slice(0, 8)}${normalizedCsu}`;
  return { arqc, arpc };
}
