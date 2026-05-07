import { Router } from "express";
import {
  createOrder,
  getAllOrders,
  getMyOrders,
  updateOrderStatus
} from "../controllers/order.controller";
import { requireAdmin, requireAuth } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import { orderCreateSchema, orderStatusSchema } from "../validators";

const router = Router();

router.use(requireAuth);
router.get("/my-orders", getMyOrders);
router.post("/", validate(orderCreateSchema), createOrder);
router.get("/", requireAdmin, getAllOrders);
router.patch("/:id/status", requireAdmin, validate(orderStatusSchema), updateOrderStatus);

export default router;
