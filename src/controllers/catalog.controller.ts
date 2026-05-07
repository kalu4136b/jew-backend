import { Category } from "../models/Category";
import { Product } from "../models/Product";
import { ApiError } from "../utils/ApiError";
import { catchAsync } from "../utils/catchAsync";

const slugify = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export const listCategories = catchAsync(async (_req, res) => {
  const categories = await Category.find().sort({ createdAt: -1 });
  res.json({ categories });
});

export const getCategoryBySlug = catchAsync(async (req, res, next) => {
  const category = await Category.findOne({ slug: req.params.slug });

  if (!category) {
    next(new ApiError(404, "Category not found"));
    return;
  }

  res.json({ category });
});

export const createCategory = catchAsync(async (req, res) => {
  const slug = req.body.slug ?? slugify(req.body.name);
  const category = await Category.create({
    ...req.body,
    slug
  });

  res.status(201).json({
    message: "Category created successfully",
    category
  });
});

export const updateCategory = catchAsync(async (req, res, next) => {
  const payload = { ...req.body };
  if (payload.name && !payload.slug) {
    payload.slug = slugify(payload.name);
  }

  const category = await Category.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true
  });

  if (!category) {
    next(new ApiError(404, "Category not found"));
    return;
  }

  res.json({
    message: "Category updated successfully",
    category
  });
});

export const deleteCategory = catchAsync(async (req, res, next) => {
  const linkedProducts = await Product.countDocuments({ category: req.params.id });

  if (linkedProducts > 0) {
    next(new ApiError(400, "Cannot delete a category that still has products"));
    return;
  }

  const category = await Category.findByIdAndDelete(req.params.id);

  if (!category) {
    next(new ApiError(404, "Category not found"));
    return;
  }

  res.json({
    message: "Category deleted successfully"
  });
});

export const listProducts = catchAsync(async (req, res) => {
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 12);
  const skip = (page - 1) * limit;
  const featured =
    req.query.featured === "true" ? true : req.query.featured === "false" ? false : undefined;

  const filter: Record<string, unknown> = {
    status: "active"
  };

  if (req.query.category) {
    filter.category = req.query.category;
  }

  if (typeof featured === "boolean") {
    filter.featured = featured;
  }

  if (req.query.search) {
    filter.$text = {
      $search: String(req.query.search)
    };
  }

  if (req.query.minPrice || req.query.maxPrice) {
    const priceFilter: Record<string, number> = {};

    if (req.query.minPrice) {
      priceFilter.$gte = Number(req.query.minPrice);
    }

    if (req.query.maxPrice) {
      priceFilter.$lte = Number(req.query.maxPrice);
    }

    filter.price = priceFilter;
  }

  const sortMap: Record<string, Record<string, 1 | -1>> = {
    newest: { createdAt: -1 },
    price_asc: { price: 1 },
    price_desc: { price: -1 },
    name_asc: { name: 1 },
    name_desc: { name: -1 }
  };

  const [products, total] = await Promise.all([
    Product.find(filter)
      .populate("category")
      .sort(sortMap[String(req.query.sort ?? "newest")] ?? sortMap.newest)
      .skip(skip)
      .limit(limit),
    Product.countDocuments(filter)
  ]);

  res.json({
    products,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit)
    }
  });
});

export const getFeaturedProducts = catchAsync(async (_req, res) => {
  const products = await Product.find({
    featured: true,
    status: "active"
  })
    .populate("category")
    .sort({ createdAt: -1 })
    .limit(8);

  res.json({ products });
});

export const getProductBySlug = catchAsync(async (req, res, next) => {
  const product = await Product.findOne({
    slug: req.params.slug,
    status: "active"
  }).populate("category");

  if (!product) {
    next(new ApiError(404, "Product not found"));
    return;
  }

  res.json({ product });
});

export const createProduct = catchAsync(async (req, res, next) => {
  const category = await Category.findById(req.body.category);
  if (!category) {
    next(new ApiError(404, "Category not found"));
    return;
  }

  const slug = req.body.slug ?? slugify(req.body.name);

  const product = await Product.create({
    ...req.body,
    slug
  });

  res.status(201).json({
    message: "Product created successfully",
    product
  });
});

export const updateProduct = catchAsync(async (req, res, next) => {
  if (req.body.category) {
    const category = await Category.findById(req.body.category);
    if (!category) {
      next(new ApiError(404, "Category not found"));
      return;
    }
  }

  const payload = { ...req.body };
  if (payload.name && !payload.slug) {
    payload.slug = slugify(payload.name);
  }

  const product = await Product.findByIdAndUpdate(req.params.id, payload, {
    new: true,
    runValidators: true
  }).populate("category");

  if (!product) {
    next(new ApiError(404, "Product not found"));
    return;
  }

  res.json({
    message: "Product updated successfully",
    product
  });
});

export const deleteProduct = catchAsync(async (req, res, next) => {
  const product = await Product.findByIdAndDelete(req.params.id);

  if (!product) {
    next(new ApiError(404, "Product not found"));
    return;
  }

  res.json({
    message: "Product deleted successfully"
  });
});
