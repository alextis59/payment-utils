import { assertDigits } from "../internal/format.js";

export function buildIso9564Format1PinBlock({ pin }) {
  const normalizedPin = assertDigits(pin, "pin", { minLength: 4, maxLength: 12 });
  return `1${normalizedPin.length.toString(16).toUpperCase()}${normalizedPin}${"F".repeat(16 - normalizedPin.length - 2)}`;
}
