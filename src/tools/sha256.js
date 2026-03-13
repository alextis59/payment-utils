import { sha256 } from "../internal/hash.js";

export function calculateSha256({ data, mode = "text" }) {
  return sha256(data, mode);
}
