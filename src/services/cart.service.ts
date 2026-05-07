export const recalculateCart = (cart: any) => {
  for (const item of cart.items) {
    item.lineTotal = item.price * item.quantity;
  }

  cart.itemCount = cart.items.reduce((count: number, item: any) => count + item.quantity, 0);
  cart.subtotal = cart.items.reduce((sum: number, item: any) => sum + item.lineTotal, 0);
  cart.shippingFee = cart.subtotal > 0 ? 0 : 0;
  cart.total = cart.subtotal + cart.shippingFee;

  return cart;
};
