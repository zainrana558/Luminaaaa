import { v4 as uuidv4 } from "uuid";

export const CSRF_COOKIE_NAME = "csrf_token";

export function getCsrfCookieConfig() {
  const value = uuidv4();
  const isProduction = process.env.NODE_ENV === "production";

  return {
    name: CSRF_COOKIE_NAME,
    value,
    httpOnly: true,
    secure: isProduction,
    sameSite: "strict" as const,
    maxAge: 60 * 60 * 24, // 24 hours
    path: "/",
  };
}