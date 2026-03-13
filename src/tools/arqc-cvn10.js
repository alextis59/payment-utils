import { assertDigits, assertHex, formatDateYYMMDD } from "../internal/format.js";
import { deriveCommonUdk, ensureResponseCodeHex, macIso9797Alg3, padIso9797Method1 } from "../internal/payment.js";
import { desEncrypt } from "../internal/des.js";
import { xorHex } from "../internal/format.js";

export function calculateArqcCvn10({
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
  cvr,
  responseCode,
  imk,
}) {
  const udk = deriveCommonUdk(
    assertDigits(pan, "pan", { exactLength: 16 }),
    assertDigits(panSequenceNumber, "panSequenceNumber", { minLength: 1, maxLength: 1 }),
    assertHex(imk, "imk", { exactLength: 32 }),
  );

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
    assertHex(atc, "atc", { exactLength: 4 }),
    assertHex(cvr, "cvr", { exactLength: 8 }),
  ].join("");

  const arqc = macIso9797Alg3(padIso9797Method1(data, 8), udk);
  const responseBuffer = ensureResponseCodeHex(responseCode);
  const arpc = desEncrypt(udk, xorHex(responseBuffer, arqc));

  return { arqc, arpc };
}
