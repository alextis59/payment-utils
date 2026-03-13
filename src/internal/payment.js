import { assert } from "./assert.js";
import { assertDigits, assertHex, decimalize, formatDateYYDDD, formatDateYYMMDD, xorHex } from "./format.js";
import { applyParity, desDecrypt, desEncrypt } from "./des.js";
import { sha1 } from "./hash.js";

export function padIso9797Method1(hex, blockSizeBytes = 8) {
  const normalized = assertHex(hex, "data");
  const blockSizeHex = blockSizeBytes * 2;
  return normalized.length % blockSizeHex === 0
    ? normalized
    : normalized.padEnd(blockSizeHex * (Math.trunc(normalized.length / blockSizeHex) + 1), "0");
}

export function padIso9797Method2(hex, blockSizeBytes = 8) {
  return padIso9797Method1(`${assertHex(hex, "data")}80`, blockSizeBytes);
}

export function calculateSecurityValue(pan, expiry, serviceCode, cvkA, cvkB) {
  const panBlock = assertDigits(pan, "PAN", { minLength: 1 }).padStart(16, "0").slice(-16);
  const validationBlock = `${assertDigits(expiry, "expiry", { exactLength: 4 })}${assertDigits(serviceCode, "serviceCode", { exactLength: 3 })}`.padEnd(16, "0");
  return decimalize(
    desEncrypt(
      `${assertHex(cvkA, "CVK A", { exactLength: 16 })}${assertHex(cvkB, "CVK B", { exactLength: 16 })}`,
      xorHex(desEncrypt(cvkA, panBlock), validationBlock),
    ),
  ).slice(0, 3);
}

export function calculatePvvValue(pan, pin, pvki, pvk) {
  const partialPan = assertDigits(pan, "PAN", { minLength: 13 }).slice(-12, -1);
  const input = `${partialPan}${assertDigits(pvki, "PVKI", { exactLength: 1 })}${assertDigits(pin, "PIN", { minLength: 4 }).slice(0, 4)}`;
  return decimalize(desEncrypt(assertHex(pvk, "PVK", { exactLength: 32 }), input)).slice(0, 4);
}

export function deriveCommonUdk(pan, panSequenceNumber, issuerMasterKey) {
  const data = `${assertDigits(pan, "PAN", { minLength: 1 })}${assertDigits(panSequenceNumber, "PAN sequence number", { minLength: 1, maxLength: 2 }).padStart(2, "0")}`.slice(-16);
  const imk = assertHex(issuerMasterKey, "issuer master key", { exactLength: 32 });
  return `${desEncrypt(imk, data)}${desEncrypt(imk, xorHex(data, "FFFFFFFFFFFFFFFF"))}`;
}

export function macIso9797Alg3(dataHex, keyHex) {
  const data = assertHex(dataHex, "data");
  const key = assertHex(keyHex, "key", { exactLength: 32 });
  let iv = "0000000000000000";
  const keyA = key.slice(0, 16);
  const keyB = key.slice(16);

  for (const block of data.match(/.{16}/g) ?? []) {
    iv = desEncrypt(keyA, xorHex(block, iv));
  }

  return desEncrypt(keyA, desDecrypt(keyB, iv));
}

export function deriveToolUdk(masterKey, pan, panSequenceNumber, method = "a", parity = "odd") {
  const mk = assertHex(masterKey, "masterKey", { exactLength: 32 });
  const normalizedPan = assertDigits(pan, "PAN", { minLength: 13, maxLength: 19 });
  const seq = assertHex(panSequenceNumber, "PAN sequence number", { exactLength: 2 });

  let udk;
  if (method === "a") {
    const data = `${normalizedPan}${seq}`.padStart(16, "0").slice(-16);
    udk = `${desEncrypt(mk, data)}${desEncrypt(mk, xorHex(data, "FFFFFFFFFFFFFFFF"))}`;
  } else {
    assert(method === "b", "method must be 'a' or 'b'");
    let panHex = normalizedPan;
    if (panHex.length % 2 === 1) {
      panHex = `0${panHex}`;
    }
    const hash = sha1(`${panHex}${seq}`, "hex").toUpperCase();
    const data = decimalize(hash).slice(0, 16);
    udk = `${desEncrypt(mk, data)}${desEncrypt(mk, xorHex(data, "FFFFFFFFFFFFFFFF"))}`;
  }

  return applyParity(udk, parity);
}

export function calculateSessionKeyForVisaCvn18(udk, atc) {
  const counter = assertHex(atc, "ATC", { exactLength: 4 });
  const left = desEncrypt(udk, `${counter}F00000000000`);
  const right = desEncrypt(udk, `${counter}0F0000000000`);
  return `${left}${right}`;
}

export function calculateSessionKeyForMchip(udk, atc, unpredictableNumber, version) {
  const counter = assertHex(atc, "ATC", { exactLength: 4 });
  if (version === "20" || version === "21") {
    return calculateSessionKeyForVisaCvn18(udk, atc);
  }

  const un = assertHex(unpredictableNumber, "unpredictableNumber", { exactLength: 8 });
  const left = desEncrypt(udk, `${counter}F000${un}`);
  const right = desEncrypt(udk, `${counter}0F00${un}`);
  return `${left}${right}`;
}

export function formatArqcTransactionDate(value) {
  return formatDateYYMMDD(value);
}

export function formatCavvJulianDate(value) {
  return formatDateYYDDD(value);
}

export function calculateIbm3624NaturalPin(pan, decimalizationTable, pinLength, pdk) {
  const normalizedPan = assertDigits(pan, "PAN", { minLength: 1 }).slice(0, 16).padEnd(16, "0");
  const decimalTable = assertDigits(decimalizationTable, "decimalizationTable", { exactLength: 16 });
  const length = Number.parseInt(assertDigits(String(pinLength), "pinLength", { minLength: 1, maxLength: 2 }), 10);
  assert(length >= 1 && length <= 12, "pinLength must be between 1 and 12");
  const encrypted = desEncrypt(assertHex(pdk, "PDK", { exactLength: 16 }), normalizedPan);
  let output = "";
  const fallback = { A: 0, B: 1, C: 2, D: 3, E: 4, F: 5 };

  for (const character of encrypted) {
    if (character >= "0" && character <= "9") {
      output += decimalTable[Number.parseInt(character, 10)];
    } else {
      output += decimalTable[fallback[character] + 10];
    }
  }

  return output.slice(0, length);
}

export function calculateIbm3624Offset(intermediatePin, customerSelectedPin) {
  const ipin = assertDigits(intermediatePin, "intermediatePin", { minLength: 4, maxLength: 12 });
  const cpin = assertDigits(customerSelectedPin, "customerSelectedPin", { minLength: 4, maxLength: 12 });
  assert(ipin.length === cpin.length, "PINs should be of equal length");

  let offset = "";
  for (let index = 0; index < ipin.length; index += 1) {
    const selected = Number.parseInt(cpin[index], 10);
    const intermediate = Number.parseInt(ipin[index], 10);
    offset += selected < intermediate ? String(10 + selected - intermediate) : String(selected - intermediate);
  }
  return offset;
}

export function ensureResponseCodeHex(responseCode) {
  assert(typeof responseCode === "string" && responseCode.length === 2, "responseCode must be 2 characters");
  return Buffer.from(responseCode, "latin1").toString("hex").toUpperCase().padEnd(16, "0");
}

export function normalizeSpaAavMode(mode) {
  if (mode === true || mode === "1" || mode === 1 || mode === "authenticated") {
    return "1";
  }
  if (mode === false || mode === "0" || mode === 0 || mode === "attempted") {
    return "0";
  }
  throw new Error("mode must identify attempted or authenticated");
}

export function uppercaseHex(value, label, exactLength) {
  return assertHex(value, label, exactLength === undefined ? {} : { exactLength });
}

export function normalizeHexOrThrow(value, label) {
  return normalizeHex(value, label);
}
