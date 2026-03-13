import { hmac } from "../internal/hash.js";

export function calculateHmac({ data, key, algorithm = "sha1", mode = "text" }) {
  return hmac(data, key, algorithm, mode);
}
