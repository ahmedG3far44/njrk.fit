import type { CookieOptions } from "express";

// Vercel sets VERCEL=1 at runtime. Use that (or an explicit override) instead of
// NODE_ENV alone because local .env files often set NODE_ENV=production.
const isDeployed =
  Boolean(process.env.VERCEL) ||
  String(process.env.COOKIE_SECURE || "").toLowerCase() === "true";

const sameSite: CookieOptions["sameSite"] = isDeployed ? "none" : "lax";

/**
 * Auth cookies must be SameSite=None; Secure when the API and client live on
 * different Vercel domains, otherwise the browser will not send them on
 * /users/me and every successful login is treated as a new session.
 */
export const getAuthCookieOptions = (maxAge: number): CookieOptions => ({
  httpOnly: true,
  secure: isDeployed,
  sameSite,
  maxAge,
});

export const clearAuthCookieOptions: CookieOptions = {
  httpOnly: true,
  secure: isDeployed,
  sameSite,
};

export const isCrossSiteCookieMode = isDeployed;
