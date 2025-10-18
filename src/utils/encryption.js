import CryptoJS from "crypto-js";

export function deriveKey(passphrase) {
  return CryptoJS.SHA256(passphrase).toString(CryptoJS.enc.Hex);
}

export function encryptData(data, key) {
  return CryptoJS.AES.encrypt(JSON.stringify(data), key).toString();
}

export function decryptData(cipher, key) {
  const bytes = CryptoJS.AES.decrypt(cipher, key);
  const txt = bytes.toString(CryptoJS.enc.Utf8);
  if (!txt) throw new Error("Decryption failed or wrong key");
  return JSON.parse(txt);
}
