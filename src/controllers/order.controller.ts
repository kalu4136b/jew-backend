import { Cart } from "../models/Cart";
import { Order } from "../models/Order";
import { Product } from "../models/Product";
import { recalculateCart } from "../services/cart.service";
import { ApiError } from "../utils/ApiError";
import { catchAsync } from "../utils/catchAsync";

export const createOrder = catchAsync(async (req, res, next) => {
  const cart = await Cart.findOne({ user: req.user!.sub });

  if (!cart || cart.items.length === 0) {
    next(new ApiError(400, "Cart is empty"));
    return;
  }

  const productsToUpdate: Array<{ product: any; quantity: number }> = [];

  for (const item of cart.items) {
    const product = await Product.findById(item.product);

    if (!product || product.status !== "active") {
      next(new ApiError(400, `Product no longer available: ${item.name}`));
      return;
    }

    if (product.stock < item.quantity) {
      next(new ApiError(400, `Insufficient stock for ${item.name}`));
      return;
    }

    productsToUpdate.push({ product, quantity: item.quantity });
  }

  for (const entry of productsToUpdate) {
    entry.product.stock -= entry.quantity;
    await entry.product.save();
  }

  const order = await Order.create({
    user: req.user!.sub,
    items: cart.items.map((item: any) => ({
      product: item.product,
      name: item.name,
      image: item.image,
      price: item.price,
      quantity: item.quantity,
      lineTotal: item.lineTotal
    })),
    shippingAddress: req.body.shippingAddress,
    paymentMethod: req.body.paymentMethod,
    notes: req.body.notes,
    subtotal: cart.subtotal,
    shippingFee: cart.shippingFee,
    total: cart.total
  });

  cart.set("items", []);
  recalculateCart(cart);
  await cart.save();

  res.status(201).json({
    message: "Order created successfully",
    order
  });
});

export const getMyOrders = catchAsync(async (req, res) => {
  const orders = await Order.find({ user: req.user!.sub }).sort({ createdAt: -1 });
  res.json({ orders });
});

export const getAllOrders = catchAsync(async (_req, res) => {
  const orders = await Order.find().populate("user", "name email role").sort({ createdAt: -1 });
  res.json({ orders });
});

export const updateOrderStatus = catchAsync(async (req, res, next) => {
  const order = await Order.findByIdAndUpdate(
    req.params.id,
    {
      status: req.body.status,
      ...(req.body.paymentStatus ? { paymentStatus: req.body.paymentStatus } : {})
    },
    { new: true, runValidators: true }
  );

  if (!order) {
    next(new ApiError(404, "Order not found"));
    return;
  }

  res.json({
    message: "Order updated successfully",
    order
  });
});
