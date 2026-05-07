import { ErrorRequestHandler } from "express";
import mongoose from "mongoose";
import { ZodError } from "zod";
import { ApiError } from "../utils/ApiError";

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ApiError) {
    res.status(error.statusCode).json({
      message: error.message,
      details: error.details ?? null
    });
    return;
  }

  if (error instanceof ZodError) {
    res.status(400).json({
      message: "Validation failed",
      details: error.flatten()
    });
    return;
  }

  if (error instanceof mongoose.Error.ValidationError) {
    res.status(400).json({
      message: "Database validation failed",
      details: error.errors
    });
    return;
  }

  if (error instanceof mongoose.Error.CastError) {
    res.status(400).json({
      message: `Invalid ${error.path}`
    });
    return;
  }

  if (typeof error === "object" && error && "code" in error && error.code === 11000) {
    res.status(409).json({
      message: "A unique field already exists",
      details: error
    });
    return;
  }

  console.error(error);
  res.status(500).json({
    message: "Internal server error"
  });
};
