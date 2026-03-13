import { assertDigits, assertHex, xorHex } from "../internal/format.js";
import { desDecrypt } from "../internal/des.js";

function parseClearPinBlock(clearPinBlock) {
  const pinLength = Number.parseInt(clearPinBlock[1], 16);
  if (pinLength < 4 || pinLength > 12) {
    throw new Error(`Invalid PIN length (${pinLength})`);
  }

  const padding = clearPinBlock.slice(2 + pinLength);
  if (!/^[F]+$/.test(padding)) {
    throw new Error(`Unable to extract, invalid padding (${clearPinBlock})`);
  }

  return clearPinBlock.slice(2, 2 + pinLength);
}

export function extractPinFromPinBlock({ pinBlock, pan, pek = "" }) {
  const normalizedPan = assertDigits(pan, "pan", { minLength: 13, maxLength: 19 });
  let clearPinBlock = assertHex(pinBlock, "pinBlock", { exactLength: 16 });

  if (pek) {
    clearPinBlock = desDecrypt(assertHex(pek, "pek", { exactLength: 32 }), clearPinBlock);
  }

  const format = clearPinBlock[0];
  if (format === "0") {
    const panField = `0000${normalizedPan.slice(-13, -1)}`;
    clearPinBlock = xorHex(clearPinBlock, panField);
  } else if (format !== "1") {
    throw new Error(`Unsupported format of PIN block${pek ? `, decrypted value ${clearPinBlock}` : ""}`);
  }

  return {
    pin: parseClearPinBlock(clearPinBlock),
    format,
    clearPinBlock,
  };
}
