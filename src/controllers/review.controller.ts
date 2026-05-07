import { Review } from "../models/Review";
import { Product } from "../models/Product";
import { Order } from "../models/Order";
import { ApiError } from "../utils/ApiError";
import { catchAsync } from "../utils/catchAsync";

export const getProductReviews = catchAsync(async (req, res) => {
  const { productId } = req.params;
  const page = Number(req.query.page ?? 1);
  const limit = Number(req.query.limit ?? 10);
  const skip = (page - 1) * limit;

  const [reviews, total] = await Promise.all([
    Review.find({ product: productId })
      .populate("user", "name")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Review.countDocuments({ product: productId })
  ]);

  const averageRating = await Review.aggregate([
    { $match: { product: productId } },
    { $group: { _id: null, avg: { $avg: "$rating" } } }
  ]);

  res.json({
    reviews,
    averageRating: averageRating[0]?.avg ?? 0,
    total,
    pagination: {
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  });
});

export const createReview = catchAsync(async (req, res, next) => {
  const { productId } = req.params;

  const product = await Product.findById(productId);
  if (!product || product.status !== "active") {
    next(new ApiError(404, "Product not found"));
    return;
  }

  const existing = await Review.findOne({
    product: productId,
    user: req.user!.sub
  });

  if (existing) {
    next(new ApiError(409, "You have already reviewed this product"));
    return;
  }

  const orderCount = await Order.countDocuments({
    user: req.user!.sub,
    items: { $elemMatch: { product: productId } },
    status: { $in: ["delivered", "confirmed"] }
  });

  const review = await Review.create({
    product: productId,
    user: req.user!.sub,
    rating: req.body.rating,
    title: req.body.title,
    comment: req.body.comment,
    verified: orderCount > 0
  });

  await review.populate("user", "name");

  res.status(201).json({
    message: "Review submitted successfully",
    review
  });
});

export const updateReview = catchAsync(async (req, res, next) => {
  const review = await Review.findOne({
    _id: req.params.id,
    user: req.user!.sub
  });

  if (!review) {
    next(new ApiError(404, "Review not found"));
    return;
  }

  review.rating = req.body.rating ?? review.rating;
  review.title = req.body.title ?? review.title;
  review.comment = req.body.comment ?? review.comment;

  await review.save();
  await review.populate("user", "name");

  res.json({
    message: "Review updated successfully",
    review
  });
});

export const deleteReview = catchAsync(async (req, res, next) => {
  const review = await Review.findOneAndDelete({
    _id: req.params.id,
    user: req.user!.sub
  });

  if (!review) {
    next(new ApiError(404, "Review not found"));
    return;
  }

  res.json({
    message: "Review deleted successfully"
  });
});
