import type { NextFunction, Request, RequestHandler, Response } from "express";

import { readSessionToken } from "../lib/auth-cookie.js";
import { UnauthorizedError } from "../lib/errors.js";
import {
  getUserBySessionToken,
  type AuthUser,
} from "../services/auth.service.js";

export function requireAuth(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  const token = readSessionToken(req);
  if (token === null) {
    next(new UnauthorizedError());
    return;
  }

  getUserBySessionToken(token)
    .then((user) => {
      if (user === null) {
        next(new UnauthorizedError());
        return;
      }
      res.locals.authUser = user;
      next();
    })
    .catch(next);
}

export function currentUser(res: Response): AuthUser {
  const user = res.locals.authUser;
  return user as AuthUser;
}

export function requireAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  requireAuth(req, res, () => {
    const user = currentUser(res);
    if (user.role !== "admin") {
      next(new UnauthorizedError("Akses khusus admin."));
      return;
    }
    next();
  });
}

export const optionalAuth: RequestHandler = (req, res, next) => {
  const token = readSessionToken(req);
  if (token === null) {
    next();
    return;
  }

  getUserBySessionToken(token)
    .then((user) => {
      if (user !== null) {
        res.locals.authUser = user;
      }
      next();
    })
    .catch(next);
};
