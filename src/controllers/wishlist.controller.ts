import { Wishlist } from "../models/Wishlist";
import { Product } from "../models/Product";
import { ApiError } from "../utils/ApiError";
import { catchAsync } from "../utils/catchAsync";

const getOrCreateWishlist = async (userId: string) => {
  let wishlist = await Wishlist.findOne({ user: userId });

  if (!wishlist) {
    wishlist = await Wishlist.create({ user: userId });
  }

  return wishlist;
};

export const getWishlist = catchAsync(async (req, res) => {
  const wishlist = await getOrCreateWishlist(req.user!.sub);
  res.json({ wishlist });
});

export const addToWishlist = catchAsync(async (req, res, next) => {
  const { productId } = req.body;

  const product = await Product.findById(productId);
  if (!product || product.status !== "active") {
    next(new ApiError(404, "Product not found"));
    return;
  }

  const wishlist = await getOrCreateWishlist(req.user!.sub);
  const existingItem = wishlist.items.find(
    (item: any) => String(item.product) === productId
  );

  if (existingItem) {
    next(new ApiError(409, "Product already in wishlist"));
    return;
  }

  wishlist.items.push({
    product: product._id,
    name: product.name,
    image: product.images[0],
    price: product.price
  });

  wishlist.itemCount = wishlist.items.length;
  await wishlist.save();

  res.status(201).json({
    message: "Item added to wishlist",
    wishlist
  });
});

export const removeFromWishlist = catchAsync(async (req, res) => {
  const wishlist = await getOrCreateWishlist(req.user!.sub);
  wishlist.set(
    "items",
    wishlist.items.filter((item: any) => String(item.product) !== req.params.productId)
  );

  wishlist.itemCount = wishlist.items.length;
  await wishlist.save();

  res.json({
    message: "Item removed from wishlist",
    wishlist
  });
});

export const clearWishlist = catchAsync(async (req, res) => {
  const wishlist = await getOrCreateWishlist(req.user!.sub);
  wishlist.set("items", []);
  wishlist.itemCount = 0;
  await wishlist.save();

  res.json({
    message: "Wishlist cleared successfully",
    wishlist
  });
});
