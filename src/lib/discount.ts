/** Porcentaje de descuento entero (18 para 1090 → 890) o null si no hay descuento real. */
export function discountPercent(regular: number, current: number): number | null {
  if (!(regular > 0) || !(current > 0) || current >= regular) return null;
  const pct = Math.round(((regular - current) / regular) * 100);
  return pct >= 1 ? pct : null;
}
