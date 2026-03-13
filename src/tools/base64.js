import { base64Transform } from "../internal/hash.js";

export function runBase64Calculator({ data, operation = "encode", mode = "text" }) {
  return base64Transform(data, operation, mode);
}
