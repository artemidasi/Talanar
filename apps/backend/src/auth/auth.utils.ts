import {
  createHash,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";

const PASSWORD_KEY_LENGTH = 64;
const PASSWORD_SALT_LENGTH = 16;

export const normalizeLogin = (login: string): string => {
  return login.trim().toLowerCase();
};

export const hashPassword = (password: string): string => {
  const salt = randomBytes(PASSWORD_SALT_LENGTH).toString("hex");
  const derivedKey = scryptSync(password, salt, PASSWORD_KEY_LENGTH);
  return `${salt}:${derivedKey.toString("hex")}`;
};

export const verifyPassword = (
  password: string,
  storedHash: string,
): boolean => {
  const [salt, hash] = storedHash.split(":");

  if (!salt || !hash) {
    return false;
  }

  const storedKey = Buffer.from(hash, "hex");

  if (storedKey.length === 0) {
    return false;
  }

  const derivedKey = scryptSync(password, salt, storedKey.length);
  return timingSafeEqual(storedKey, derivedKey);
};

export const hashSessionId = (sessionId: string): string => {
  return createHash("sha256").update(sessionId).digest("hex");
};

export const parseCookieHeader = (
  header: string | undefined,
): Record<string, string> => {
  if (!header) {
    return {};
  }

  return header.split(";").reduce<Record<string, string>>((cookies, part) => {
    const separatorIndex = part.indexOf("=");

    if (separatorIndex === -1) {
      return cookies;
    }

    const name = part.slice(0, separatorIndex).trim();
    const value = part.slice(separatorIndex + 1).trim();

    if (!name || name in cookies) {
      return cookies;
    }

    try {
      cookies[name] = decodeURIComponent(value);
    } catch {
      cookies[name] = value;
    }

    return cookies;
  }, {});
};

export const normalizeEmail = (email: string): string => {
  return email.trim().toLowerCase();
};
