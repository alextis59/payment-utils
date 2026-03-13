import { sha1 } from "../internal/hash.js";

export function calculateSha1({ data, mode = "text" }) {
  return sha1(data, mode);
}
