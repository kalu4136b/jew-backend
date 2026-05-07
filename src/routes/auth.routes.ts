import { Router } from "express";
import { getCurrentUser, login, logout, register } from "../controllers/auth.controller";
import { requireAuth } from "../middlewares/auth";
import { authLimiter } from "../middlewares/rateLimit";
import { validate } from "../middlewares/validate";
import { loginSchema, registerSchema } from "../validators";

const router = Router();

router.post("/register", authLimiter, validate(registerSchema), register);
router.post("/login", authLimiter, validate(loginSchema), login);
router.post("/logout", logout);
router.get("/me", requireAuth, getCurrentUser);

export default router;
