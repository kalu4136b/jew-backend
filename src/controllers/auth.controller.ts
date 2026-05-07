import bcrypt from "bcryptjs";
import { CookieOptions } from "express";
import { env } from "../config/env";
import { Cart } from "../models/Cart";
import { User } from "../models/User";
import { ApiError } from "../utils/ApiError";
import { catchAsync } from "../utils/catchAsync";
import { signToken } from "../utils/jwt";

const cookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: env.isProduction
};

const sanitizeUser = (user: {
  _id: unknown;
  name: string;
  email: string;
  role: string;
  phone?: string | null;
  addresses?: unknown[];
}) => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
  role: user.role,
  phone: user.phone ?? undefined,
  addresses: user.addresses ?? []
});

export const register = catchAsync(async (req, res, next) => {
  const { name, email, password, phone } = req.body;

  const existingUser = await User.findOne({ email });
  if (existingUser) {
    next(new ApiError(409, "An account with this email already exists"));
    return;
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const user = await User.create({
    name,
    email,
    passwordHash,
    phone
  });

  await Cart.create({ user: user._id });

  const token = signToken({
    sub: String(user._id),
    email: user.email,
    role: user.role
  });

  res.cookie(env.jwtCookieName, token, cookieOptions);
  res.status(201).json({
    message: "User registered successfully",
    user: sanitizeUser(user),
    token
  });
});

export const login = catchAsync(async (req, res, next) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) {
    next(new ApiError(401, "Invalid email or password"));
    return;
  }

  const passwordMatches = await bcrypt.compare(password, user.passwordHash);
  if (!passwordMatches) {
    next(new ApiError(401, "Invalid email or password"));
    return;
  }

  const token = signToken({
    sub: String(user._id),
    email: user.email,
    role: user.role
  });

  res.cookie(env.jwtCookieName, token, cookieOptions);
  res.json({
    message: "Logged in successfully",
    user: sanitizeUser(user),
    token
  });
});

export const logout = catchAsync(async (_req, res) => {
  res.clearCookie(env.jwtCookieName, cookieOptions);
  res.json({ message: "Logged out successfully" });
});

export const getCurrentUser = catchAsync(async (req, res, next) => {
  const user = await User.findById(req.user?.sub).select("-passwordHash");
  if (!user) {
    next(new ApiError(404, "User not found"));
    return;
  }

  res.json({
    user: sanitizeUser({
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      phone: user.phone,
      addresses: user.addresses
    })
  });
});
