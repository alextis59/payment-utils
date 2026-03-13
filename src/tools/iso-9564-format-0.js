import { assertDigits, validateLuhn, xorHex } from "../internal/format.js";

export function buildIso9564Format0PinBlock({ pan, pin }) {
  const normalizedPan = assertDigits(pan, "pan", { minLength: 13, maxLength: 19 });
  const normalizedPin = assertDigits(pin, "pin", { minLength: 4, maxLength: 12 });

  const pinField = `0${normalizedPin.length.toString(16).toUpperCase()}${normalizedPin}${"F".repeat(16 - normalizedPin.length - 2)}`;
  const panField = `0000${normalizedPan.slice(-13, -1)}`;
  return xorHex(pinField, panField);
}

export function isLuhnOptionalWarning(pan) {
  return !validateLuhn(assertDigits(pan, "pan", { minLength: 13, maxLength: 19 }));
}
