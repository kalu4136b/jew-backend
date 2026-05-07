import { RequestHandler } from "express";
import { ZodTypeAny } from "zod";
import { ApiError } from "../utils/ApiError";

export const validate = (schema: ZodTypeAny): RequestHandler => {
  return (req, _res, next) => {
    const parsed = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query
    });

    if (!parsed.success) {
      const messages = (parsed.error as any).issues.map((e: any) => e.message).join(", ");
      next(new ApiError(400, messages));
      return;
    }

    const data = parsed.data as any;
    req.body = data.body ?? req.body;
    req.params = data.params ?? req.params;
    req.query = data.query ?? req.query;

    next();
  };
};
