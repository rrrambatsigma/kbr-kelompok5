import type { CookieOptions, Request, Response } from "express";

import { env } from "../config/env.js";
import { sessionMaxAgeMs } from "../services/auth.service.js";

export function sessionCookieOptions(): CookieOptions {
  return {
    httpOnly: true,
    sameSite: env.sessionCookieSameSite,
    secure: env.sessionCookieSecure,
    path: "/",
    maxAge: sessionMaxAgeMs(),
    ...(env.sessionCookieDomain === ""
      ? {}
      : { domain: env.sessionCookieDomain }),
  };
}

export function setSessionCookie(res: Response, token: string): void {
  res.cookie(env.sessionCookieName, token, sessionCookieOptions());
}

export function clearSessionCookie(res: Response): void {
  const options = sessionCookieOptions();
  delete options.maxAge;
  res.clearCookie(env.sessionCookieName, options);
}

export function readSessionToken(req: Request): string | null {
  const value = req.cookies?.[env.sessionCookieName];
  return typeof value === "string" && value !== "" ? value : null;
}
