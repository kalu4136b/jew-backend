import { Router } from "express";
import {
  addToWishlist,
  clearWishlist,
  getWishlist,
  removeFromWishlist
} from "../controllers/wishlist.controller";
import { requireAuth } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { wishlistItemSchema } from "../validators";

const router = Router();

router.use(requireAuth);
router.get("/", getWishlist);
router.post("/items", validate(wishlistItemSchema), addToWishlist);
router.delete("/items/:productId", removeFromWishlist);
router.delete("/", clearWishlist);

export default router;
