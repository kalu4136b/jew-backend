import { Cart } from "../models/Cart";
import { Product } from "../models/Product";
import { recalculateCart } from "../services/cart.service";
import { ApiError } from "../utils/ApiError";
import { catchAsync } from "../utils/catchAsync";

const getOrCreateCart = async (userId: string) => {
  let cart = await Cart.findOne({ user: userId });

  if (!cart) {
    cart = await Cart.create({ user: userId });
  }

  return cart;
};

export const getCart = catchAsync(async (req, res) => {
  const cart = await getOrCreateCart(req.user!.sub);
  res.json({ cart });
});

export const addCartItem = catchAsync(async (req, res, next) => {
  const { productId, quantity } = req.body;

  const product = await Product.findById(productId);
  if (!product || product.status !== "active") {
    next(new ApiError(404, "Product not found"));
    return;
  }

  if (product.stock < quantity) {
    next(new ApiError(400, "Requested quantity exceeds available stock"));
    return;
  }

  const cart = await getOrCreateCart(req.user!.sub);
  const existingItem = cart.items.find((item: any) => String(item.product) === productId);

  if (existingItem) {
    existingItem.quantity += quantity;
    existingItem.price = product.price;
    existingItem.name = product.name;
    existingItem.image = product.images[0];

    if (existingItem.quantity > product.stock) {
      next(new ApiError(400, "Requested quantity exceeds available stock"));
      return;
    }
  } else {
    cart.items.push({
      product: product._id,
      name: product.name,
      image: product.images[0],
      price: product.price,
      quantity,
      lineTotal: product.price * quantity
    });
  }

  recalculateCart(cart);
  await cart.save();

  res.status(201).json({
    message: "Item added to cart",
    cart
  });
});

export const updateCartItem = catchAsync(async (req, res, next) => {
  const { quantity } = req.body;
  const { productId } = req.params;

  const [cart, product] = await Promise.all([getOrCreateCart(req.user!.sub), Product.findById(productId)]);

  if (!product || product.status !== "active") {
    next(new ApiError(404, "Product not found"));
    return;
  }

  if (product.stock < quantity) {
    next(new ApiError(400, "Requested quantity exceeds available stock"));
    return;
  }

  const item = cart.items.find((cartItem: any) => String(cartItem.product) === productId);
  if (!item) {
    next(new ApiError(404, "Cart item not found"));
    return;
  }

  item.quantity = quantity;
  item.price = product.price;
  item.name = product.name;
  item.image = product.images[0];

  recalculateCart(cart);
  await cart.save();

  res.json({
    message: "Cart updated successfully",
    cart
  });
});

export const removeCartItem = catchAsync(async (req, res) => {
  const cart = await getOrCreateCart(req.user!.sub);
  cart.set(
    "items",
    cart.items.filter((item: any) => String(item.product) !== req.params.productId)
  );

  recalculateCart(cart);
  await cart.save();

  res.json({
    message: "Item removed from cart",
    cart
  });
});

export const clearCart = catchAsync(async (req, res) => {
  const cart = await getOrCreateCart(req.user!.sub);
  cart.set("items", []);

  recalculateCart(cart);
  await cart.save();

  res.json({
    message: "Cart cleared successfully",
    cart
  });
});
