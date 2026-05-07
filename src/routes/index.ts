import { Router } from "express";
import authRoutes from "./auth.routes";
import { categoryRouter, productRouter } from "./catalog.routes";
import { appointmentRouter, contactRouter, newsletterRouter } from "./engagement.routes";
import cartRoutes from "./cart.routes";
import orderRoutes from "./order.routes";
import wishlistRoutes from "./wishlist.routes";
import reviewRoutes from "./review.routes";

const router = Router();

router.get("/health", (_req, res) => {
  res.json({
    message: "API is healthy"
  });
});

router.use("/auth", authRoutes);
router.use("/categories", categoryRouter);
router.use("/products", productRouter);
router.use("/newsletter", newsletterRouter);
router.use("/contact", contactRouter);
router.use("/appointments", appointmentRouter);
router.use("/cart", cartRoutes);
router.use("/orders", orderRoutes);
router.use("/wishlist", wishlistRoutes);
router.use("/reviews", reviewRoutes);

export default router;
