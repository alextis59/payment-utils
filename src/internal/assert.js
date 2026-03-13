export function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

export function assertString(value, label) {
  assert(typeof value === "string", `${label} must be a string`);
}
