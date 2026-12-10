export function calculateOrderPricing(subtotal) {
  const normalizedSubtotal = Number(subtotal.toFixed(2));
  const deliveryFee = normalizedSubtotal >= 499 ? 0 : 40;
  const discount = normalizedSubtotal >= 1000
    ? Number((normalizedSubtotal * 0.05).toFixed(2))
    : 0;
  return {
    subtotal: normalizedSubtotal,
    deliveryFee,
    discount,
    total: Number((normalizedSubtotal + deliveryFee - discount).toFixed(2))
  };
}

export function formatRupees(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(Number(amount) || 0);
}
