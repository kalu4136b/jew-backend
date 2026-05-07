import { Router } from "express";
import {
  createReview,
  deleteReview,
  getProductReviews,
  updateReview
} from "../controllers/review.controller";
import { requireAuth } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { reviewCreateSchema, reviewUpdateSchema } from "../validators";

const router = Router();

router.get("/product/:productId", getProductReviews);
router.use(requireAuth);
router.post("/product/:productId", validate(reviewCreateSchema), createReview);
router.patch("/:id", validate(reviewUpdateSchema), updateReview);
router.delete("/:id", deleteReview);

export default router;
