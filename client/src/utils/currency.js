const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2
});

export function formatINR(amount) {
  return inrFormatter.format(Number(amount) || 0);
}

export function getOrderPricing(subtotal) {
  const amount = Number(subtotal) || 0;
  const deliveryFee = amount >= 499 || amount === 0 ? 0 : 40;
  const discount = amount >= 1000 ? Number((amount * 0.05).toFixed(2)) : 0;
  return {
    subtotal: amount,
    deliveryFee,
    discount,
    total: Number((amount + deliveryFee - discount).toFixed(2))
  };
}
