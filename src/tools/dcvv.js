import { assertDigits, assertHex } from "../internal/format.js";
import { decimalize, xorHex } from "../internal/format.js";
import { desEncrypt } from "../internal/des.js";
import { deriveCommonUdk } from "../internal/payment.js";

export function calculateDcvv({ pan, expiry, serviceCode, atc, mdk }) {
  const normalizedPan = assertDigits(pan, "pan", { minLength: 13, maxLength: 19 });
  const normalizedExpiry = assertDigits(expiry, "expiry", { exactLength: 4 });
  const normalizedServiceCode = assertDigits(serviceCode, "serviceCode", { exactLength: 3 });
  const normalizedAtc = assertHex(atc, "atc", { exactLength: 4 });
  const normalizedMdk = assertHex(mdk, "mdk", { exactLength: 32 });

  const udk = deriveCommonUdk(normalizedPan, "00", normalizedMdk);
  const data = `${normalizedAtc}${normalizedPan.slice(-12)}`;
  const validationBlock = `${normalizedExpiry}${normalizedServiceCode}000000000`;

  return decimalize(
    desEncrypt(
      udk,
      xorHex(desEncrypt(udk.slice(0, 16), data), validationBlock),
    ),
  ).slice(0, 3);
}
