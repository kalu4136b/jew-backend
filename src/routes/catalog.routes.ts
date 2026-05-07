import { Router } from "express";
import {
  createCategory,
  createProduct,
  deleteCategory,
  deleteProduct,
  getCategoryBySlug,
  getFeaturedProducts,
  getProductBySlug,
  listCategories,
  listProducts,
  updateCategory,
  updateProduct
} from "../controllers/catalog.controller";
import { requireAdmin } from "../middlewares/auth";
import { validate } from "../middlewares/validate";
import {
  categoryCreateSchema,
  categoryUpdateSchema,
  productCreateSchema,
  productListSchema,
  productUpdateSchema,
  slugParamSchema
} from "../validators";

const categoryRouter = Router();
const productRouter = Router();

categoryRouter.get("/", listCategories);
categoryRouter.get("/:slug", validate(slugParamSchema), getCategoryBySlug);
categoryRouter.post("/", requireAdmin, validate(categoryCreateSchema), createCategory);
categoryRouter.patch("/:id", requireAdmin, validate(categoryUpdateSchema), updateCategory);
categoryRouter.delete("/:id", requireAdmin, validate(categoryUpdateSchema.pick({ params: true })), deleteCategory);

productRouter.get("/", validate(productListSchema), listProducts);
productRouter.get("/featured", getFeaturedProducts);
productRouter.get("/:slug", validate(slugParamSchema), getProductBySlug);
productRouter.post("/", requireAdmin, validate(productCreateSchema), createProduct);
productRouter.patch("/:id", requireAdmin, validate(productUpdateSchema), updateProduct);
productRouter.delete("/:id", requireAdmin, validate(productUpdateSchema.pick({ params: true })), deleteProduct);

export { categoryRouter, productRouter };
