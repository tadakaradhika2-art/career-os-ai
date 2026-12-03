
import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from "crypto";

import type {
  AssessmentDifficulty,
  VerificationQuestion,
} from "@/types/career";

export interface AssessmentTokenPayload {
  version: 1;
  issuedAt: number;
  expiresAt: number;
  skillName: string;
  difficulty: AssessmentDifficulty;
  poweredBy: "gemini" | "fallback";
  questions: VerificationQuestion[];
}

function getEncryptionKey(): Buffer {
  const secret = process.env.ASSESSMENT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("ASSESSMENT_SECRET must contain at least 32 characters.");
  }

  return createHash("sha256").update(secret).digest();
}

export function encryptAssessment(
  payload: AssessmentTokenPayload
): string {
  const iv = randomBytes(12);

  const cipher = createCipheriv(
    "aes-256-gcm",
    getEncryptionKey(),
    iv
  );

  const encrypted = Buffer.concat([
    cipher.update(JSON.stringify(payload), "utf8"),
    cipher.final(),
  ]);

  const authTag = cipher.getAuthTag();

  return [
    iv.toString("base64url"),
    authTag.toString("base64url"),
    encrypted.toString("base64url"),
  ].join(".");
}

export function decryptAssessment(
  token: string
): AssessmentTokenPayload {
  if (typeof token !== "string" || token.length > 100_000) {
    throw new Error("Invalid assessment token.");
  }

  const parts = token.split(".");

  if (parts.length !== 3 || parts.some((part) => !part)) {
    throw new Error("Invalid assessment token.");
  }

  const [ivPart, tagPart, encryptedPart] = parts;

  const iv = Buffer.from(ivPart, "base64url");
  const authTag = Buffer.from(tagPart, "base64url");
  const encrypted = Buffer.from(encryptedPart, "base64url");

  if (iv.length !== 12 || authTag.length !== 16 || encrypted.length === 0) {
    throw new Error("Invalid assessment token.");
  }

  const decipher = createDecipheriv(
    "aes-256-gcm",
    getEncryptionKey(),
    iv
  );

  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ]);

  const payload = JSON.parse(
    decrypted.toString("utf8")
  ) as AssessmentTokenPayload;

  if (
    payload.version !== 1 ||
    !Number.isFinite(payload.expiresAt) ||
    payload.expiresAt <= Date.now() ||
    !Array.isArray(payload.questions) ||
    payload.questions.length === 0
  ) {
    throw new Error("Assessment token is invalid or expired.");
  }

  return payload;
}
