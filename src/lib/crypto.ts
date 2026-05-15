/**
 * AES-256-GCM encryption helpers for storing sensitive values (e.g. env vars) in the database.
 *
 * Stored format: `iv.authTag.ciphertext`  (all hex-encoded, dot-separated)
 *
 * Requires ENCRYPTION_KEY env var – a 32-byte (64 hex char) random secret.
 * Generate: node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
 */
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from "crypto";

const ALGORITHM = "aes-256-gcm";
const KEY_LEN = 32;
const SALT = "dock-my-server-v1"; // fixed salt for key derivation – keep stable

function getKey(): Buffer {
  const secret = process.env.ENCRYPTION_KEY;
  if (!secret || secret.length < 16) {
    throw new Error(
      "ENCRYPTION_KEY env var is missing or too short. " +
        "Generate one with: node -e \"console.log(require('crypto').randomBytes(32).toString('hex'))\""
    );
  }
  return scryptSync(secret, SALT, KEY_LEN);
}

/** Encrypts plaintext to `iv.authTag.ciphertext` (hex). */
export function encrypt(plaintext: string): string {
  const key = getKey();
  const iv = randomBytes(16);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("hex")}.${tag.toString("hex")}.${encrypted.toString("hex")}`;
}

/** Decrypts a value previously returned by `encrypt`. */
export function decrypt(stored: string): string {
  const key = getKey();
  const parts = stored.split(".");
  if (parts.length !== 3) throw new Error("Invalid encrypted value format");
  const [ivHex, tagHex, ctHex] = parts;
  const iv = Buffer.from(ivHex, "hex");
  const tag = Buffer.from(tagHex, "hex");
  const ct = Buffer.from(ctHex, "hex");
  const decipher = createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(tag);
  return decipher.update(ct).toString("utf8") + decipher.final("utf8");
}

/** Returns true if a string looks like an encrypted value. */
export function isEncrypted(value: string): boolean {
  const parts = value.split(".");
  return parts.length === 3 && parts.every((p) => /^[0-9a-f]+$/i.test(p));
}
