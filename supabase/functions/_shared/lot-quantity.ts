// Made-to-order capacity is separate from inventory ready to ship.
export function madeToOrderLimit(tags?: string[], limit?: number): number | undefined {
  return tags?.includes("bajo-pedido") && typeof limit === "number" && Number.isSafeInteger(limit) && limit > 0
    ? limit : undefined;
}

// Fixed lots must never be silently rounded or clamped to a different number.
export function validateFixedLot(lotQuantities: number[] | undefined, qty: unknown, stock: number | undefined): boolean {
  if (lotQuantities === undefined) return true;
  return Array.isArray(lotQuantities) && typeof qty === "number" && Number.isSafeInteger(qty)
    && qty > 0 && lotQuantities.includes(qty) && qty <= Number(stock ?? 0);
}
