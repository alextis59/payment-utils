import { calculateIbm3624Offset } from "../internal/payment.js";

export function calculateIbm3624PinOffset({ intermediatePin, customerSelectedPin }) {
  return calculateIbm3624Offset(intermediatePin, customerSelectedPin);
}
