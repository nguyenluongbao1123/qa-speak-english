import crypto from "crypto";
import { NextRequest } from "next/server";

export const SESSION_COOKIE_NAME = "qa_speak_session";
const SESSION_SALT = "qa-speak-httpOnly-pin-session-v1";

function getConfiguredPin(): string {
  return (process.env.APP_ACCESS_PIN || "").trim();
}

export function isPinRequired(): boolean {
  return getConfiguredPin().length > 0;
}

function sha256Buffer(input: string): Buffer {
  return crypto.createHash("sha256").update(input, "utf8").digest();
}

export function computeSessionToken(pin: string): string {
  return crypto
    .createHmac("sha256", pin)
    .update(SESSION_SALT, "utf8")
    .digest("hex");
}

export function verifyPinInput(candidatePin: string): boolean {
  const configured = getConfiguredPin();
  if (!configured) return true;
  const a = sha256Buffer(configured);
  const b = sha256Buffer(candidatePin.trim());
  return crypto.timingSafeEqual(a, b);
}

export function isRequestAuthorized(req: NextRequest): boolean {
  const configured = getConfiguredPin();
  if (!configured) return true;

  const cookieVal = req.cookies.get(SESSION_COOKIE_NAME)?.value || "";
  if (!cookieVal) return false;

  const expected = computeSessionToken(configured);
  const a = sha256Buffer(expected);
  const b = sha256Buffer(cookieVal);
  return crypto.timingSafeEqual(a, b);
}

export function isSecureCookieContext(req: NextRequest): boolean {
  const proto = req.headers.get("x-forwarded-proto") || req.nextUrl.protocol;
  return proto.startsWith("https");
}
