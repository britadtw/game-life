import { cookies } from "next/headers";
import crypto from "crypto";

// Lightweight admin gate for the /admin area.
// A signed, HttpOnly cookie proves the holder entered ADMIN_PASSWORD.
// The signing key is derived from ADMIN_PASSWORD, so rotating the password
// also invalidates every existing session. If ADMIN_PASSWORD is unset the
// admin area fails closed (nobody is treated as an admin).

const COOKIE = "gl_admin";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days, in seconds

function secret(): string {
  const pw = process.env.ADMIN_PASSWORD;
  if (!pw) {
    throw new Error("ADMIN_PASSWORD is not set; the admin area is disabled");
  }
  return pw;
}

function signExpiry(exp: number): string {
  const mac = crypto
    .createHmac("sha256", secret())
    .update(String(exp))
    .digest("base64url");
  return `${exp}.${mac}`;
}

function isValidToken(token: string | undefined): boolean {
  if (!token) return false;
  const dot = token.lastIndexOf(".");
  if (dot <= 0) return false;
  const expStr = token.slice(0, dot);
  const mac = token.slice(dot + 1);
  const exp = Number(expStr);
  if (!Number.isFinite(exp) || exp < Date.now()) return false;
  const expected = crypto
    .createHmac("sha256", secret())
    .update(expStr)
    .digest("base64url");
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

// Constant-time password check (compares SHA-256 digests so lengths never leak).
export function verifyPassword(candidate: string): boolean {
  if (!candidate) return false;
  const a = crypto.createHash("sha256").update(candidate).digest();
  const b = crypto.createHash("sha256").update(secret()).digest();
  return crypto.timingSafeEqual(a, b);
}

export const ADMIN_COOKIE = COOKIE;
export const ADMIN_COOKIE_MAX_AGE = MAX_AGE;

export function issueSessionValue(): string {
  return signExpiry(Date.now() + MAX_AGE * 1000);
}

export async function isAdmin(): Promise<boolean> {
  try {
    const store = await cookies();
    return isValidToken(store.get(COOKIE)?.value);
  } catch {
    // ADMIN_PASSWORD unset or cookie unreadable -> fail closed.
    return false;
  }
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) {
    throw new Error("Unauthorized");
  }
}
