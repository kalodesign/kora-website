// Fixed lots must never be silently rounded or clamped to a different number.
export function validateFixedLot(lotQuantities: number[] | undefined, qty: unknown, stock: number | undefined): boolean {
  if (lotQuantities === undefined) return true;
  return Array.isArray(lotQuantities) && typeof qty === "number" && Number.isSafeInteger(qty)
    && qty > 0 && lotQuantities.includes(qty) && qty <= Number(stock ?? 0);
}
