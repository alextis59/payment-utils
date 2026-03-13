import { assert, assertString } from "./assert.js";

export function normalizeHex(value, label = "hex value") {
  assertString(value, label);
  const normalized = value.replace(/\s+/g, "").toUpperCase();
  assert(/^[0-9A-F]*$/.test(normalized), `${label} must contain only hexadecimal digits`);
  return normalized;
}

export function assertHex(value, label, options = {}) {
  const hex = normalizeHex(value, label);
  const {
    exactLength,
    minLength,
    maxLength,
    evenLength = true,
  } = options;

  if (exactLength !== undefined) {
    assert(hex.length === exactLength, `${label} must be ${exactLength} hex characters`);
  }

  if (minLength !== undefined) {
    assert(hex.length >= minLength, `${label} must be at least ${minLength} hex characters`);
  }

  if (maxLength !== undefined) {
    assert(hex.length <= maxLength, `${label} must be at most ${maxLength} hex characters`);
  }

  if (evenLength) {
    assert(hex.length % 2 === 0, `${label} must contain an even number of hex characters`);
  }

  return hex;
}

export function assertDigits(value, label, options = {}) {
  assertString(value, label);
  const normalized = value.replace(/\s+/g, "");
  assert(/^\d*$/.test(normalized), `${label} must contain only digits`);

  const { exactLength, minLength, maxLength } = options;
  if (exactLength !== undefined) {
    assert(normalized.length === exactLength, `${label} must be ${exactLength} digits`);
  }
  if (minLength !== undefined) {
    assert(normalized.length >= minLength, `${label} must be at least ${minLength} digits`);
  }
  if (maxLength !== undefined) {
    assert(normalized.length <= maxLength, `${label} must be at most ${maxLength} digits`);
  }

  return normalized;
}

export function hexToBuffer(hex) {
  return Buffer.from(assertHex(hex, "hex value"), "hex");
}

export function bufferToHex(buffer) {
  return Buffer.from(buffer).toString("hex").toUpperCase();
}

export function hexToAscii(hex) {
  return Buffer.from(assertHex(hex, "hex value"), "hex").toString("latin1");
}

export function asciiToHex(text) {
  assertString(text, "text");
  return Buffer.from(text, "latin1").toString("hex").toUpperCase();
}

export function utf8ToHex(text) {
  assertString(text, "text");
  return Buffer.from(text, "utf8").toString("hex").toUpperCase();
}

export function xorHex(a, b, labelA = "left operand", labelB = "right operand") {
  const left = assertHex(a, labelA);
  const right = assertHex(b, labelB);
  assert(left.length === right.length, "Hex operands must be of the same length");

  const leftBytes = hexToBuffer(left);
  const rightBytes = hexToBuffer(right);
  const result = Buffer.alloc(leftBytes.length);

  for (let index = 0; index < leftBytes.length; index += 1) {
    result[index] = leftBytes[index] ^ rightBytes[index];
  }

  return bufferToHex(result);
}

export function andHex(a, b) {
  const left = hexToBuffer(assertHex(a, "left operand"));
  const right = hexToBuffer(assertHex(b, "right operand"));
  assert(left.length === right.length, "Hex operands must be of the same length");

  const result = Buffer.alloc(left.length);
  for (let index = 0; index < left.length; index += 1) {
    result[index] = left[index] & right[index];
  }
  return bufferToHex(result);
}

export function orHex(a, b) {
  const left = hexToBuffer(assertHex(a, "left operand"));
  const right = hexToBuffer(assertHex(b, "right operand"));
  assert(left.length === right.length, "Hex operands must be of the same length");

  const result = Buffer.alloc(left.length);
  for (let index = 0; index < left.length; index += 1) {
    result[index] = left[index] | right[index];
  }
  return bufferToHex(result);
}

export function notHex(a) {
  const value = hexToBuffer(assertHex(a, "operand"));
  const result = Buffer.alloc(value.length);
  for (let index = 0; index < value.length; index += 1) {
    result[index] = value[index] ^ 0xff;
  }
  return bufferToHex(result);
}

export function decimalize(hex) {
  const normalized = assertHex(hex, "hex value");
  let output = "";

  for (const character of normalized) {
    if (character >= "0" && character <= "9") {
      output += character;
    }
  }

  const map = {
    A: "0",
    B: "1",
    C: "2",
    D: "3",
    E: "4",
    F: "5",
  };

  for (const character of normalized) {
    if (character < "0" || character > "9") {
      output += map[character];
    }
  }

  return output;
}

export function getLuhnCheckDigit(value, includeExistingCheckDigit = false) {
  const digits = assertDigits(value, "PAN", { minLength: 1 });
  let sum = 0;
  let parityIndex = 0;
  const start = digits.length - (includeExistingCheckDigit ? 2 : 1);

  for (let index = start; index >= 0; index -= 1, parityIndex += 1) {
    let digit = Number.parseInt(digits[index], 10);
    if (parityIndex % 2 === 0) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }
    sum += digit;
  }

  return sum % 10 === 0 ? "0" : String(10 - (sum % 10));
}

export function validateLuhn(value) {
  const digits = assertDigits(value, "PAN", { minLength: 2 });
  return getLuhnCheckDigit(digits, true) === digits.at(-1);
}

export function formatDateYYMMDD(value) {
  const date = value instanceof Date ? value : new Date(value);
  assert(!Number.isNaN(date.valueOf()), "transactionDate must be a valid date");

  const year = String(date.getUTCFullYear()).slice(-2);
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}${month}${day}`;
}

export function formatDateYYDDD(value) {
  const date = value instanceof Date ? value : new Date(value);
  assert(!Number.isNaN(date.valueOf()), "transactionDate must be a valid date");

  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  const current = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
  const dayOfYear = String(Math.floor((current - start) / 86400000)).padStart(3, "0");
  return `${String(date.getUTCFullYear()).slice(-2)}${dayOfYear}`;
}

export function base64EncodeHex(hex) {
  return Buffer.from(assertHex(hex, "hex value"), "hex").toString("base64");
}

export function base64DecodeToHex(value) {
  assertString(value, "Base64 value");
  return Buffer.from(value, "base64").toString("hex").toUpperCase();
}
