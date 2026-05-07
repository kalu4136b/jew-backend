import { RequestHandler } from "express";
import { env } from "../config/env";
import { USER_ROLES, UserRole } from "../constants/roles";
import { ApiError } from "../utils/ApiError";
import { verifyToken } from "../utils/jwt";

const extractToken = (authorizationHeader?: string, cookieToken?: string) => {
  if (cookieToken) {
    return cookieToken;
  }

  if (authorizationHeader?.startsWith("Bearer ")) {
    return authorizationHeader.replace("Bearer ", "");
  }

  return null;
};

export const requireAuth: RequestHandler = (req, _res, next) => {
  const token = extractToken(req.headers.authorization, req.cookies?.[env.jwtCookieName]);

  if (!token) {
    next(new ApiError(401, "Authentication required"));
    return;
  }

  try {
    req.user = verifyToken(token);
    next();
  } catch {
    next(new ApiError(401, "Invalid or expired token"));
  }
};

export const requireRole = (...roles: UserRole[]): RequestHandler => {
  return (req, _res, next) => {
    if (!req.user) {
      next(new ApiError(401, "Authentication required"));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(new ApiError(403, "You do not have permission for this action"));
      return;
    }

    next();
  };
};

export const requireAdmin = requireRole(USER_ROLES.ADMIN);
