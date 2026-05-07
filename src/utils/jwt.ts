import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { UserRole } from "../constants/roles";

export interface TokenPayload {
  sub: string;
  email: string;
  role: UserRole;
}

export const signToken = (payload: TokenPayload) =>
  jwt.sign(payload, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn as jwt.SignOptions["expiresIn"]
  });

export const verifyToken = (token: string) => jwt.verify(token, env.jwtSecret) as TokenPayload;
