import { assertDigits, getLuhnCheckDigit, validateLuhn } from "../internal/format.js";

export function validateLuhnPan(pan) {
  return validateLuhn(assertDigits(pan, "pan", { minLength: 13, maxLength: 19 }));
}

export function generateLuhnCheckDigit(panWithoutCheckDigit) {
  return getLuhnCheckDigit(assertDigits(panWithoutCheckDigit, "panWithoutCheckDigit", { minLength: 1 }));
}
