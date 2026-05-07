import { Router } from "express";
import {
  addCartItem,
  clearCart,
  getCart,
  removeCartItem,
  updateCartItem
} from "../controllers/cart.controller";
import { requireAuth } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { cartItemCreateSchema, cartItemUpdateSchema } from "../validators";

const router = Router();

router.use(requireAuth);
router.get("/", getCart);
router.post("/items", validate(cartItemCreateSchema), addCartItem);
router.patch("/items/:productId", validate(cartItemUpdateSchema), updateCartItem);
router.delete("/items/:productId", validate(cartItemUpdateSchema.pick({ params: true })), removeCartItem);
router.delete("/", clearCart);

export default router;
