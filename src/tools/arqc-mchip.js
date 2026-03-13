import { assertDigits, assertHex, formatDateYYMMDD } from "../internal/format.js";
import { deriveCommonUdk, calculateSessionKeyForMchip, macIso9797Alg3, padIso9797Method2 } from "../internal/payment.js";
import { desEncrypt } from "../internal/des.js";
import { xorHex } from "../internal/format.js";

function calculateMchipArpc(arqc, responseCode, keyHex) {
  const buffer = `${assertHex(responseCode, "arpcResponseCode", { exactLength: 4 })}000000000000`;
  return desEncrypt(keyHex, xorHex(buffer, arqc));
}

export function calculateArqcMchip({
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
  arpcResponseCode,
  version = "16",
  imk,
  cumulativeOfflineTransactionAmount = "",
  consecutiveOfflineTransactionsNumber = "",
}) {
  const normalizedVersion = String(version);
  if (!["16", "17", "20", "21"].includes(normalizedVersion)) {
    throw new Error("version must be 16, 17, 20, or 21");
  }

  const udk = deriveCommonUdk(
    assertDigits(pan, "pan", { minLength: 16, maxLength: 19 }),
    assertDigits(panSequenceNumber, "panSequenceNumber", { minLength: 1, maxLength: 1 }),
    assertHex(imk, "imk", { exactLength: 32 }),
  );

  const normalizedAtc = assertHex(atc, "atc", { exactLength: 4 });
  const normalizedUn = assertHex(unpredictableNumber, "unpredictableNumber", { exactLength: 8 });
  const sessionKey = calculateSessionKeyForMchip(udk, normalizedAtc, normalizedUn, normalizedVersion);

  const baseData = [
    assertDigits(amountAuthorized, "amountAuthorized", { exactLength: 12 }),
    assertDigits(amountOther, "amountOther", { exactLength: 12 }),
    assertDigits(countryCode, "countryCode", { exactLength: 3 }).padStart(4, "0"),
    assertHex(tvr, "tvr", { exactLength: 10 }),
    assertDigits(currencyCode, "currencyCode", { exactLength: 3 }).padStart(4, "0"),
    formatDateYYMMDD(transactionDate),
    assertDigits(transactionType, "transactionType", { exactLength: 2 }),
    normalizedUn,
    assertHex(aip, "aip", { exactLength: 4 }),
    normalizedAtc,
    assertHex(cvr, "cvr", { exactLength: 12 }),
  ];

  if (normalizedVersion === "17" || normalizedVersion === "21") {
    baseData.push(
      assertDigits(cumulativeOfflineTransactionAmount, "cumulativeOfflineTransactionAmount", { exactLength: 12 }),
      assertDigits(consecutiveOfflineTransactionsNumber, "consecutiveOfflineTransactionsNumber", { minLength: 1, maxLength: 2 }).padStart(2, "0"),
      "FF",
    );
  }

  const arqc = macIso9797Alg3(padIso9797Method2(baseData.join(""), 8), sessionKey);
  const arpcKey = normalizedVersion === "16" || normalizedVersion === "17" ? udk : sessionKey;
  const arpc = calculateMchipArpc(arqc, arpcResponseCode, arpcKey);

  return { arqc, arpc };
}
