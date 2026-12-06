export function formatRobux(value: number): string {
  const safeValue = Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;
  return `${new Intl.NumberFormat("en-US").format(safeValue)} Robux`;
}

export function discountPercent(originalPrice: number, salePrice: number): number {
  if (!Number.isFinite(originalPrice) || !Number.isFinite(salePrice) || originalPrice <= 0) {
    return 0;
  }

  return Math.min(100, Math.max(0, Math.round(((originalPrice - salePrice) / originalPrice) * 100)));
}

export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
